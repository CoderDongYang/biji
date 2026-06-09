const prisma = require('../prisma');

const getList = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const language = req.query.language || '';
    const tag = req.query.tag || '';
    const sort = req.query.sort || 'newest';

    const where = {};
    if (language) where.language = language;
    if (tag) {
      where.tags = { some: { tag: { name: tag } } };
    }

    const isPopularSort = sort === 'popular';

    const [allSnippets, total] = await Promise.all([
      prisma.snippet.findMany({
        where,
        include: {
          author: { select: { id: true, username: true } },
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.snippet.count({ where }),
    ]);

    let sorted = allSnippets;
    if (isPopularSort) {
      sorted = allSnippets.sort((a, b) => b._count.likes - a._count.likes);
    }

    const skip = (page - 1) * limit;
    const snippets = sorted.slice(skip, skip + limit);

    const formatted = snippets.map((s) => ({
      ...s,
      tags: s.tags.map((st) => st.tag),
      likeCount: s._count.likes,
      commentCount: s._count.comments,
      _count: undefined,
    }));

    res.json({
      snippets: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const { id } = req.params;

    const snippet = await prisma.snippet.findUnique({
      where: { id: parseInt(id) },
      include: {
        author: { select: { id: true, username: true, createdAt: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    if (!snippet) {
      return res.status(404).json({ message: '片段不存在' });
    }

    let isLiked = false;
    if (req.user) {
      const like = await prisma.like.findUnique({
        where: { snippetId_userId: { snippetId: snippet.id, userId: req.user.id } },
      });
      isLiked = !!like;
    }

    res.json({
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
      likeCount: snippet._count.likes,
      commentCount: snippet._count.comments,
      isLiked,
      _count: undefined,
    });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { title, description, code, language, tagIds = [], newTags = [] } = req.body;

    if (!title || !code || !language) {
      return res.status(400).json({ message: '标题、代码和语言为必填项' });
    }

    const tagConnects = [...tagIds].map((id) => ({ id }));

    for (const name of newTags) {
      const tag = await prisma.tag.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      tagConnects.push({ id: tag.id });
    }

    const snippet = await prisma.snippet.create({
      data: {
        title,
        description: description || null,
        code,
        language,
        authorId: req.user.id,
        tags: {
          create: tagConnects.map((t) => ({
            tag: { connect: { id: t.id } },
          })),
        },
      },
      include: {
        author: { select: { id: true, username: true } },
        tags: { include: { tag: true } },
      },
    });

    res.status(201).json({
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, code, language, tagIds = [], newTags = [] } = req.body;

    const existing = await prisma.snippet.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return res.status(404).json({ message: '片段不存在' });
    }

    if (existing.authorId !== req.user.id) {
      return res.status(403).json({ message: '无权修改此片段' });
    }

    const tagConnects = [...tagIds].map((tid) => ({ id: tid }));

    for (const name of newTags) {
      const tag = await prisma.tag.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      tagConnects.push({ id: tag.id });
    }

    await prisma.snippetTag.deleteMany({
      where: { snippetId: parseInt(id) },
    });

    const snippet = await prisma.snippet.update({
      where: { id: parseInt(id) },
      data: {
        title: title || existing.title,
        description: description !== undefined ? description : existing.description,
        code: code || existing.code,
        language: language || existing.language,
        tags: {
          create: tagConnects.map((t) => ({
            tag: { connect: { id: t.id } },
          })),
        },
      },
      include: {
        author: { select: { id: true, username: true } },
        tags: { include: { tag: true } },
      },
    });

    res.json({
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.snippet.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existing) {
      return res.status(404).json({ message: '片段不存在' });
    }

    if (existing.authorId !== req.user.id) {
      return res.status(403).json({ message: '无权删除此片段' });
    }

    await prisma.snippet.delete({ where: { id: parseInt(id) } });

    res.json({ message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

const search = async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const sort = req.query.sort || 'newest';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;

    if (!q.trim()) {
      return res.status(400).json({ message: '请输入搜索关键词' });
    }

    const where = {
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { code: { contains: q } },
      ],
    };

    const isPopularSort = sort === 'popular';

    const [allSnippets, total] = await Promise.all([
      prisma.snippet.findMany({
        where,
        include: {
          author: { select: { id: true, username: true } },
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.snippet.count({ where }),
    ]);

    let sorted = allSnippets;
    if (isPopularSort) {
      sorted = allSnippets.sort((a, b) => b._count.likes - a._count.likes);
    }

    const skip = (page - 1) * limit;
    const snippets = sorted.slice(skip, skip + limit);

    const formatted = snippets.map((s) => ({
      ...s,
      tags: s.tags.map((st) => st.tag),
      likeCount: s._count.likes,
      commentCount: s._count.comments,
      _count: undefined,
    }));

    res.json({
      snippets: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getList, getOne, create, update, remove, search };
