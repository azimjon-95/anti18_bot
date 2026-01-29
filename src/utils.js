function normalizeText(user) {
  const text = `${user?.first_name || ""} ${user?.last_name || ""} ${user?.username || ""}`;
  return text.toLowerCase();
}

function parseBannedWords(envValue) {
  if (!envValue) return [];

  // 🔑 MUHIM QATOR
  const value = Array.isArray(envValue)
    ? envValue.join(",")
    : String(envValue);

  return value
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
}

function isBadUser(user, bannedWords) {
  const text = normalizeText(user);
  return bannedWords.some(word => text.includes(word));
}

module.exports = {
  normalizeText,
  parseBannedWords,
  isBadUser
};
