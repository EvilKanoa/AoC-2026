export const keyBy = <
  T extends object,
  K extends string | number | symbol = string,
>(
  data: Array<T>,
  field: keyof T,
): Record<string, T> =>
  data.reduce(
    (acc, item) => {
      const key = item[field] as K;
      acc[key] = item;
      return acc;
    },
    {} as Record<K, T>,
  );
