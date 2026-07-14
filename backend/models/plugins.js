// Applied to every schema so API responses look the same shape as before
// (id instead of _id, no __v) — keeps the frontend untouched.
function applyIdTransform(schema) {
  schema.set('toJSON', {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      // Safety net: these only exist on User docs, but stripping them
      // unconditionally here means a route can never accidentally leak a
      // password hash or reset token by forgetting to sanitize manually.
      delete ret.password;
      delete ret.resetToken;
      delete ret.resetTokenExpiry;
      return ret;
    },
  });
}

module.exports = { applyIdTransform };
