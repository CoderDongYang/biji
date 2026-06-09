const prisma = require('../prisma');

const getProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: { id: true, username: true, email: true, createdAt: true },
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const [snippets, totalSnippets, totalLikes] = await Promise.all([
      prisma.snippet.findMany({
        where: { authorId: user.id },
        include: {
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.snippet.count({ where: { authorId: user.id } }),
      prisma.like.count({
        where: { snippet: { authorId: user.id } },
      }),
    ]);

    const formatted = snippets.map((s) => ({
      ...s,
      tags: s.tags.map((st) => st.tag),
      likeCount: s._count.likes,
      commentCount: s._count.comments,
      _count: undefined,
    }));

    res.json({
      user,
      snippets: formatted,
      stats: { totalSnippets, totalLikes },
      pagination: {
        page,
        limit,
        total: totalSnippets,
        totalPages: Math.ceil(totalSnippets / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [totalSnippets, totalLikes] = await Promise.all([
      prisma.snippet.count({ where: { authorId: parseInt(id) } }),
      prisma.like.count({
        where: { snippet: { authorId: parseInt(id) } },
      }),
    ]);

    res.json({ stats: { totalSnippets, totalLikes } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, getStats };
