let impl = null;

async function getBcryptImpl() {
  if (impl) return impl;
  try {
    const mod = await import('bcrypt');
    impl = mod.default || mod;
    return impl;
  } catch {
    const mod = await import('bcryptjs');
    impl = mod.default || mod;
    return impl;
  }
}

export async function hashPassword(plain, rounds = 12) {
  const lib = await getBcryptImpl();
  return lib.hash(plain, rounds);
}

export async function verifyPassword(plain, hash) {
  const lib = await getBcryptImpl();
  return lib.compare(plain, hash);
}
