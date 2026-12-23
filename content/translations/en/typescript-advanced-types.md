# Advanced TypeScript Types

## Generic constraints

Constraints require a generic parameter to satisfy a particular shape, such as having a length property.

```typescript
interface Lengthwise {
  length: number
}

function loggingIdentity<T extends Lengthwise>(arg: T): T {
  console.log(arg.length) // 现在我们知道 arg 有 length 属性
  return arg
}
```

A key constraint lets a function return the type of the selected property.

```typescript
// 确保泛型参数有 length 属性
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}

const person = { name: 'Alice', age: 30 }
const name = getProperty(person, 'name') // string
const age = getProperty(person, 'age') // number
```

## Conditional types

A conditional type chooses between types using T extends U ? X : Y. The infer keyword can extract array elements or function return types.

```typescript
T extends U ? X : Y
```

```typescript
// 非空类型
type NonNullable<T> = T extends null | undefined ? never : T

// 数组元素类型
type ArrayElement<T> = T extends (infer U)[] ? U : never

// 函数返回类型
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never
```

## Mapped types

Mapped types construct new types from existing properties. They can make properties optional or readonly, or replace their types.

```typescript
// 将所有属性变为可选
type Partial<T> = {
  [P in keyof T]?: T[P]
}

// 将所有属性变为只读
type Readonly<T> = {
  readonly [P in keyof T]: T[P]
}

// 自定义映射类型
type Stringify<T> = {
  [K in keyof T]: string
}
```

## Template literal types

TypeScript 4.1 introduced template literal types for constructing types from string patterns.

```typescript
type EventName<T extends string> = `on${Capitalize<T>}`
type MouseEvent = EventName<'click' | 'hover'> // "onClick" | "onHover"

// API 路径类型
type ApiPath<T extends string> = `/api/${T}`
type UserApi = ApiPath<'users' | 'posts'> // "/api/users" | "/api/posts"
```

## Composing utilities

Mapped and conditional types can be combined recursively for deep readonly and partial types.

```typescript
// 深度只读
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P]
}

// 深度可选
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

// 提取函数参数类型
type Parameters<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never
```

## Application examples

A generic API response keeps its data type while sharing status and message fields.

```typescript
interface ApiResponse<T> {
  data: T
  status: number
  message: string
}

type User = {
  id: number
  name: string
  email: string
}

type UserResponse = ApiResponse<User>
```

A form field can carry validation rules for its value.

```typescript
type ValidationRule<T> = {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: T) => boolean
}

type FormField<T> = {
  value: T
  error?: string
  rules?: ValidationRule<T>
}
```

These utilities improve type safety and reduce repeated definitions.
