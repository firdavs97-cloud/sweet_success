
import React from 'react';
import { CandyType } from './types';

export const CANDY_ICONS: Record<CandyType, React.ReactNode> = {
  [CandyType.GUMMY_BEAR]: <span className="text-2xl">🧸</span>,
  [CandyType.LOLLIPOP]: <span className="text-2xl">🍭</span>,
  [CandyType.CHOCOLATE]: <span className="text-2xl">🍫</span>,
  [CandyType.DONUT]: <span className="text-2xl">🍩</span>,
  [CandyType.CUPCAKE]: <span className="text-2xl">🧁</span>
};

export const CANDY_COLORS: Record<CandyType, string> = {
  [CandyType.GUMMY_BEAR]: 'bg-orange-400',
  [CandyType.LOLLIPOP]: 'bg-pink-400',
  [CandyType.CHOCOLATE]: 'bg-amber-800',
  [CandyType.DONUT]: 'bg-purple-400',
  [CandyType.CUPCAKE]: 'bg-blue-400'
};
