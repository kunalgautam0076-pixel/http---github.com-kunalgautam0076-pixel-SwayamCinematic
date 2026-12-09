export function cloudinaryUrl(url, options = '') {
  return options ? `${url}${url.includes('?') ? '&' : '?'}${options}` : url;
}
