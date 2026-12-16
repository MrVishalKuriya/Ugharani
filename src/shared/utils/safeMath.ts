/**
 * Safe arithmetic expression parser for Khatabook-style inline amount calculator.
 * Supports +, -, *, / (and ×, ÷) with standard operator precedence without eval() or new Function().
 */

export interface MathEvalResult {
  value: number | null;
  isExpression: boolean;
}

export function evaluateAmountExpression(rawInput: string): MathEvalResult {
  const cleaned = (rawInput || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  if (!cleaned) {
    return { value: null, isExpression: false };
  }

  // Only allow digits, decimal point, and basic arithmetic operators
  if (!/^[0-9.+\-*/]+$/.test(cleaned)) {
    return { value: null, isExpression: false };
  }

  // Strip trailing operators while the user is mid-typing (e.g. "120+45+")
  const trimmed = cleaned.replace(/[+\-*/.]+$/, '');
  if (!trimmed) {
    return { value: null, isExpression: false };
  }

  const isExpression = /[+\-*/]/.test(trimmed.slice(1));

  // Tokenize into numbers and operators
  const tokens: string[] = [];
  let i = 0;
  while (i < trimmed.length) {
    const ch = trimmed[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < trimmed.length && ((trimmed[i] >= '0' && trimmed[i] <= '9') || trimmed[i] === '.')) {
        if (trimmed[i] === '.') dotCount++;
        if (dotCount > 1) return { value: null, isExpression };
        numStr += trimmed[i];
        i++;
      }
      tokens.push(numStr);
    } else if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      // Handle leading unary minus/plus
      if (tokens.length === 0 && (ch === '-' || ch === '+')) {
        tokens.push('0');
      }
      // Collapse consecutive operators by keeping the latest
      if (tokens.length > 0 && /^[+\-*/]$/.test(tokens[tokens.length - 1])) {
        tokens[tokens.length - 1] = ch;
      } else {
        tokens.push(ch);
      }
      i++;
    } else {
      return { value: null, isExpression };
    }
  }

  if (tokens.length === 0) {
    return { value: null, isExpression };
  }
  if (/^[+\-*/]$/.test(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (tokens.length === 0) {
    return { value: null, isExpression };
  }

  // Pass 1: Multiplication & Division
  const addSubStack: (number | string)[] = [];
  let idx = 0;
  const firstNum = parseFloat(tokens[0]);
  if (!Number.isFinite(firstNum)) return { value: null, isExpression };
  addSubStack.push(firstNum);
  idx = 1;

  while (idx < tokens.length) {
    const op = tokens[idx];
    const nextNum = parseFloat(tokens[idx + 1]);
    if (!Number.isFinite(nextNum)) return { value: null, isExpression };

    if (op === '*' || op === '/') {
      const prev = addSubStack.pop() as number;
      if (op === '/' && nextNum === 0) return { value: null, isExpression };
      const res = op === '*' ? prev * nextNum : prev / nextNum;
      addSubStack.push(res);
    } else if (op === '+' || op === '-') {
      addSubStack.push(op);
      addSubStack.push(nextNum);
    } else {
      return { value: null, isExpression };
    }
    idx += 2;
  }

  // Pass 2: Addition & Subtraction
  let total = addSubStack[0] as number;
  for (let j = 1; j < addSubStack.length; j += 2) {
    const op = addSubStack[j];
    const operand = addSubStack[j + 1] as number;
    if (op === '+') total += operand;
    else if (op === '-') total -= operand;
  }

  if (!Number.isFinite(total)) {
    return { value: null, isExpression };
  }

  const rounded = Math.round(total * 100) / 100;
  return { value: rounded, isExpression };
}
