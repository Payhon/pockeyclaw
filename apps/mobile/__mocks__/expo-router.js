const noop = () => {};

module.exports = {
  __esModule: true,
  router: {
    push: noop,
    back: noop,
    replace: noop,
  },
  useRouter() {
    return module.exports.router;
  },
  Stack: function Stack() {
    return null;
  },
};
