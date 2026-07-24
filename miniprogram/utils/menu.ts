export const categories: Array<{ key: CategoryKey; name: string; image: string }> = [
  { key: 'breakfast', name: '早饭', image: '/assets/category-breakfast.webp' },
  { key: 'lunch', name: '午饭', image: '/assets/category-lunch.webp' },
  { key: 'dinner', name: '晚饭', image: '/assets/category-dinner.webp' },
  { key: 'drink', name: '饮品', image: '/assets/category-drink.webp' }
];

export const products: Product[] = [
  { id: 'strawberry-pancake', category: 'breakfast', name: '草莓松饼', description: '松软松饼与新鲜草莓', image: '/assets/category-breakfast.webp', kind: 'normal', priceCents: 1800 },
  { id: 'egg-toast', category: 'breakfast', name: '芝士厚蛋吐司', description: '松软吐司与厚蛋', image: '/assets/category-lunch.webp', kind: 'normal', priceCents: 1800 },
  { id: 'teriyaki-rice', category: 'lunch', name: '照烧鸡腿饭', description: '微甜照烧汁，搭配时蔬', image: '/assets/category-breakfast.webp', kind: 'normal', priceCents: 2600 },
  { id: 'cream-pasta', category: 'lunch', name: '奶油蘑菇意面', description: '奶香白酱与鲜香蘑菇', image: '/assets/category-lunch.webp', kind: 'normal', priceCents: 2500 },
  { id: 'strawberry-cake', category: 'dinner', name: '草莓奶油蛋糕', description: '轻盈奶油与草莓', image: '/assets/category-dinner.webp', kind: 'normal', priceCents: 2200 },
  { id: 'baked-rice', category: 'dinner', name: '芝士焗饭', description: '浓郁芝士与软糯米饭', image: '/assets/category-dinner.webp', kind: 'normal', priceCents: 2400 },
  { id: 'pearl-milk-tea', category: 'drink', name: '珍珠奶茶', description: '红茶奶香与黑糖珍珠', image: '/assets/category-drink.webp', kind: 'milk_tea', prices: { medium: 1200, large: 1500 } },
  { id: 'osmanthus-milk-tea', category: 'drink', name: '桂花乌龙奶茶', description: '清香乌龙与桂花', image: '/assets/category-drink.webp', kind: 'milk_tea', prices: { medium: 1300, large: 1600 } }
];
