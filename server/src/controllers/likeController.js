const prisma = require('../prisma');

const toggle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const snippetId = parseInt(id);

    const snippet = await prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet) {
      return res.status(404).json({ message: '片段不存在' });
    }

    const existing = await prisma.like.findUnique({
      where: { snippetId_userId: { snippetId, userId } },
    });

    if (existing) {
      await prisma.like.delete({
        where: { snippetId_userId: { snippetId, userId } },
      });
      res.json({ liked: false, message: '已取消点赞' });
    } else {
      await prisma.like.create({
        data: { snippetId, userId },
      });
      res.json({ liked: true, message: '已点赞' });
    }
  } catch (err) {
    next(err);
  }
};

const getStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const snippetId = parseInt(id);

    let liked = false;
    if (req.user) {
      const like = await prisma.like.findUnique({
        where: { snippetId_userId: { snippetId, userId: req.user.id } },
      });
      liked = !!like;
    }

    res.json({ liked });
  } catch (err) {
    next(err);
  }
};

module.exports = { toggle, getStatus };
