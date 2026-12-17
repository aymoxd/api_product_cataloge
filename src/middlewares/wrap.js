// Wrap an async controller to forward errors to next()
const wrap = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = wrap;
