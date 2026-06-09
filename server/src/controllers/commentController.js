const prisma = require('../prisma');

const getBySnippet = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comments = await prisma.comment.findMany({
      where: { snippetId: parseInt(id) },
      include: {
        author: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: '评论内容不能为空' });
    }

    const snippet = await prisma.snippet.findUnique({
      where: { id: parseInt(id) },
    });

    if (!snippet) {
      return res.status(404).json({ message: '片段不存在' });
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        snippetId: parseInt(id),
        authorId: req.user.id,
      },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBySnippet, create };
