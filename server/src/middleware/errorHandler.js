const errorHandler = (err, req, res, _next) => {
  console.error(err.stack);

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      const field = err.meta?.target?.[0] || 'field';
      return res.status(409).json({ message: `${field} 已被使用` });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ message: '资源不存在' });
    }
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: '无效的令牌' });
  }

  const status = err.statusCode || 500;
  const message = err.message || '服务器内部错误';

  res.status(status).json({ message });
};

module.exports = errorHandler;
