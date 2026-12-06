export const permute = <T>(data: T[]): T[][] => {
  if (data.length === 0) return [[]];

  return data.flatMap((v, i) => {
    const remaining = [...data.slice(0, i), ...data.slice(i + 1)];
    return permute(remaining).map((perm) => [v, ...perm]);
  });
};
