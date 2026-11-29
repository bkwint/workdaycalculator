interface CacheInterface {
  startDate: string,
  endDate: string,
  dayToIndex: Record<string, number>,
  days: string[],
}

export default CacheInterface;
