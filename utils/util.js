function extractUrl(text) {
  var pattern = /https?:\/\/(?:www\.|[-a-zA-Z0-9.@:%_+~#=]{1,256}\.[a-zA-Z0-9()]{1,6})[^\s]*/g;
  var match = text.match(pattern);
  return match ? match[0] : null;
}

export { extractUrl };
