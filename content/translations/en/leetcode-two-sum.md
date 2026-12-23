# LeetCode 1. Two Sum

## Problem

Given an integer array and a target, return the indices of the two numbers that add up to the target. Each input has exactly one answer, and the same element cannot be used twice.

## Example

```javascript
输入：nums = [2,7,11,15], target = 9
输出：[0,1]
解释：因为 nums[0] + nums[1] == 9 ，返回 [0, 1] 。
```

## Approach 1 — Brute force

Use two nested loops to examine each pair.

```typescript
function twoSum(nums: number[], target: number): number[] {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}
```

**Time:** O(n²)

**Space:** O(1)

## Approach 2 — Hash map

Store each number and its index in a map. For each element, look up the complement before storing the current number. This prevents using the same element twice.

```typescript
function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>()

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i]

    if (map.has(complement)) {
      return [map.get(complement)!, i]
    }

    map.set(nums[i], i)
  }

  return []
}
```

**Time:** O(n) on average

**Space:** O(n)

The map provides average constant-time lookup. A single pass trades additional space for faster lookup.

## Related problems

- LeetCode 15. 3Sum
- LeetCode 18. 4Sum
- LeetCode 167. Two Sum II
