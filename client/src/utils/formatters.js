export const formatPrice = (amount = 0) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const splitPriceParts = (amount = 0) => {
  const num = Number(amount) || 0;
  const fixed = num.toFixed(2);
  const [whole, dec] = fixed.split('.');
  return { whole: Number(whole).toLocaleString('en-IN'), dec };
};

export const resolveImageUrl = (src, width = 600) => {
  if (!src) {
    return `https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=${width}&q=80`;
  }
  if (src.includes('res.cloudinary.com') && src.includes('/upload/')) {
    const [prefix, rest] = src.split('/upload/');
    if (rest && !rest.startsWith('f_auto')) {
      return `${prefix}/upload/f_auto,q_auto,w_${width},c_limit/${rest}`;
    }
  }
  if (src.startsWith('http') || src.startsWith('data:')) return src;
  return src;
};

export const exportRowsToCsv = (filename, rows) => {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
