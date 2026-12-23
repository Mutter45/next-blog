# LeetCode 206. Reverse Linked List

## Problem

Given the head of a singly linked list, reverse the list and return the new head.

## Example

```text
输入：head = [1,2,3,4,5]
输出：[5,4,3,2,1]
```

## Approach 1 — Iteration

Use previous, current and next pointers to reverse each link in place. Save the next node before changing the current link.

```typescript
class ListNode {
  val: number
  next: ListNode | null
  constructor(val?: number, next?: ListNode | null) {
    this.val = val === undefined ? 0 : val
    this.next = next === undefined ? null : next
  }
}

function reverseList(head: ListNode | null): ListNode | null {
  if (!head) return head
  let prev: ListNode | null = null
  let curr: ListNode | null = head
  while (curr) {
    const next: ListNode | null = curr.next
    curr.next = prev
    prev = curr
    curr = next
  }
  return prev
}
```

**Time:** O(n)

**Space:** O(1)

## Approach 2 — Recursion

Point the current node to its predecessor, then recurse on the remaining list. When the current node is null, return the previous node.

```typescript
class ListNode {
  val: number
  next: ListNode | null
  constructor(val?: number, next?: ListNode | null) {
    this.val = val === undefined ? 0 : val
    this.next = next === undefined ? null : next
  }
}

function reverseList(cur: ListNode | null, prev: ListNode | null = null): ListNode | null {
  if (!cur) return prev
  const next = cur.next
  cur.next = prev
  return reverseList(next, cur)
}
```

**Time:** O(n)

**Space:** O(n) for the call stack.

## Key points

Iteration uses constant space and avoids stack depth limits. Recursion expresses the same operation compactly. Empty lists and single nodes are handled by the base case.

## Related problems

- LeetCode 92. Reverse Linked List II
- LeetCode 24. Swap Nodes in Pairs
- LeetCode 234. Palindrome Linked List
