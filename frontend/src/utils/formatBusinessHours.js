const normalizeDayTitle = (rawDays, index) => {
  const lower = String(rawDays || '').trim().toLowerCase();
  if (!lower) return index === 0 ? 'Weekday' : index === 1 ? 'Weekend' : '';
  if (/weekend|sun|sat\b/.test(lower) && !/mon|tue|wed|thu|fri|weekday/.test(lower)) {
    return 'Weekend';
  }
  if (/weekday|mon|tue|wed|thu|fri/.test(lower)) {
    return 'Weekday';
  }
  return index === 0 ? 'Weekday' : index === 1 ? 'Weekend' : rawDays.trim();
};

/**
 * Parse admin-entered opening hours into display rows with Weekday / Weekend titles.
 */
export const parseBusinessHours = (raw) => {
  const text = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();

  if (!text) return [];

  const parenthesizedPattern = /([^(]+?)\s*\(([^)]+)\)/g;
  const parenthesizedMatches = [...text.matchAll(parenthesizedPattern)];

  if (parenthesizedMatches.length) {
    return parenthesizedMatches.map((match, idx) => ({
      days: normalizeDayTitle(match[1], idx),
      hours: match[2].trim(),
    }));
  }

  if (text.includes('\n')) {
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const schedules = [];

    for (let index = 0; index < lines.length; index += 1) {
      const current = lines[index];
      const inlineMatch = current.match(/^(.+?)\s*\(([^)]+)\)\s*$/);

      if (inlineMatch) {
        schedules.push({
          days: normalizeDayTitle(inlineMatch[1], schedules.length),
          hours: inlineMatch[2].trim(),
        });
        continue;
      }

      const next = lines[index + 1];
      const currentLooksLikeDays = /^[A-Za-z]/.test(current) && !/\d/.test(current);
      const nextLooksLikeHours = next && /\d/.test(next) && !/^[A-Za-z]+(?:\s*-\s*[A-Za-z]+)?$/.test(next);

      if (currentLooksLikeDays && nextLooksLikeHours) {
        schedules.push({
          days: normalizeDayTitle(current, schedules.length),
          hours: next,
        });
        index += 1;
        continue;
      }

      schedules.push({
        days: normalizeDayTitle('', schedules.length),
        hours: current,
      });
    }

    if (schedules.length) return schedules;
  }

  return [{ days: 'Weekday', hours: text }];
};
