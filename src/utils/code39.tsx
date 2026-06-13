import React from 'react';

const CODE39_MAP: Record<string, string> = {
  '0': '000110100', '1': '100100001', '2': '001100001', '3': '101100000',
  '4': '000110001', '5': '100110000', '6': '001110000', '7': '000100101',
  '8': '100100100', '9': '001100100', 'A': '100001001', 'B': '001001001',
  'C': '101001000', 'D': '000011001', 'E': '100011000', 'F': '001011000',
  'G': '000001101', 'H': '100001100', 'I': '001001100', 'J': '000011100',
  'K': '100000011', 'L': '001000011', 'M': '101000010', 'N': '000010011',
  'O': '100010010', 'P': '001010010', 'Q': '000000111', 'R': '100000110',
  'S': '001000110', 'T': '000010110', 'U': '110000001', 'V': '011000001',
  'W': '111000000', 'X': '010010001', 'Y': '110010000', 'Z': '011010000',
  '-': '010000101', '.': '110000100', ' ': '011000100', '*': '010010100'
};

interface Code39Props {
  value: string;
  width?: number;
  height?: number;
  showText?: boolean;
}

export function Code39Barcode({ value, width = 1.2, height = 45, showText = true }: Code39Props) {
  const text = `*${value.toUpperCase()}*`;
  const elements: { isBar: boolean; width: number }[] = [];
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const pattern = CODE39_MAP[char] || CODE39_MAP[' '];
    
    for (let j = 0; j < 9; j++) {
      const isBar = j % 2 === 0;
      const isWide = pattern[j] === '1';
      const w = isWide ? 2.5 * width : 1 * width;
      elements.push({ isBar, width: w });
    }
    
    if (i < text.length - 1) {
      elements.push({ isBar: false, width: 1 * width });
    }
  }
  
  const totalWidth = elements.reduce((sum, el) => sum + el.width, 0);
  let currentX = 0;
  
  return (
    <div className="flex flex-col items-center justify-center bg-white p-2 rounded-lg">
      <svg width={totalWidth} height={height} viewBox={`0 0 ${totalWidth} ${height}`} className="block">
        {elements.map((el, idx) => {
          const x = currentX;
          currentX += el.width;
          if (el.isBar) {
            return (
              <rect
                key={idx}
                x={x}
                y={0}
                width={el.width}
                height={height}
                fill="black"
              />
            );
          }
          return null;
        })}
      </svg>
      {showText && (
        <span className="text-[10px] font-mono tracking-[0.2em] mt-1 text-stone-800 font-bold uppercase">
          {value}
        </span>
      )}
    </div>
  );
}

export function QRCodeSVG({ value, size = 80 }: { value: string; size?: number }) {
  const N = 21;
  const grid: boolean[][] = Array(N).fill(null).map(() => Array(N).fill(false));
  
  const drawSquare = (x: number, y: number, s: number, val: boolean) => {
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (x + r < N && y + c < N) {
          grid[x + r][y + c] = val;
        }
      }
    }
  };
  
  const drawFinder = (x: number, y: number) => {
    drawSquare(x, y, 7, true);
    drawSquare(x + 1, y + 1, 5, false);
    drawSquare(x + 2, y + 2, 3, true);
  };
  
  drawFinder(0, 0);
  drawFinder(14, 0);
  drawFinder(0, 14);
  
  for (let i = 8; i < 13; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }
  
  grid[13][8] = true;
  
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  
  let seed = Math.abs(hash) || 12345;
  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };
  
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const isFinder = 
        (r < 8 && c < 8) || 
        (r > 13 && c < 8) || 
        (r < 8 && c > 13);
      const isTiming = r === 6 || c === 6;
      
      if (!isFinder && !isTiming) {
        grid[r][c] = random() > 0.45;
      }
    }
  }
  
  const cellSize = size / N;
  
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white p-1 rounded-lg">
      {grid.map((row, rIdx) => 
        row.map((val, cIdx) => {
          if (val) {
            return (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx * cellSize}
                y={rIdx * cellSize}
                width={cellSize + 0.1}
                height={cellSize + 0.1}
                fill="black"
              />
            );
          }
          return null;
        })
      )}
    </svg>
  );
}
