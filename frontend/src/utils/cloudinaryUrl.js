export function cloudinaryUrl(url, options = '') {
  return options ? `${url}${url.includes('?') ? '&' : '?'}${options}` : url;
}

export function optimizeCloudinaryUrl(url, width = 900) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto:good,w_${width},c_limit/`);
}
