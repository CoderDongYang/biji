const prisma = require('../prisma');

const getAll = async (req, res, next) => {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { snippets: true } } },
    });

    res.json({
      tags: tags.map((t) => ({
        ...t,
        snippetCount: t._count.snippets,
        _count: undefined,
      })),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll };
