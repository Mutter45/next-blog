# Node.js Performance

## Event loop

Node.js uses an event-driven, non-blocking I/O model. The event loop includes timers, pending callbacks, internal work, polling, check and close callbacks.

```typescript
// 事件循环的六个阶段
const phases = [
  'timers', // 执行 setTimeout 和 setInterval 回调
  'pending', // 执行 I/O 回调
  'idle,prepare', // 内部使用
  'poll', // 获取新的 I/O 事件
  'check', // 执行 setImmediate 回调
  'close', // 执行 close 事件回调
]
```

This example illustrates synchronous execution and nextTick scheduling. The relative order of setTimeout and setImmediate can vary with the execution context.

```typescript
console.log('1. 同步代码')

setTimeout(() => {
  console.log('2. setTimeout')
}, 0)

setImmediate(() => {
  console.log('3. setImmediate')
})

process.nextTick(() => {
  console.log('4. nextTick')
})

console.log('5. 同步代码结束')

// 输出顺序：
// 1. 同步代码
// 5. 同步代码结束
// 4. nextTick
// 2. setTimeout
// 3. setImmediate
```

## Memory management

V8 manages garbage collection. Heap statistics help track memory usage over time.

```typescript
// 监控垃圾回收
const v8 = require('v8')

setInterval(() => {
  const heapStats = v8.getHeapStatistics()
  console.log('Heap Used:', heapStats.used_heap_size)
  console.log('Heap Total:', heapStats.total_heap_size)
}, 5000)
```

Heap snapshots can help diagnose retained objects. Taking snapshots has a performance cost, so use them carefully in a controlled environment.

```typescript
// 使用 heapdump 检测内存泄漏
const heapdump = require('heapdump')

// 定期生成堆快照
setInterval(() => {
  heapdump.writeSnapshot((err, filename) => {
    if (err) console.error(err)
    else console.log('Heap dump written to', filename)
  })
}, 30000)
```

For large files, streams can process chunks without loading the entire file into memory. Production code should handle stream errors and backpressure.

```typescript
const fs = require('fs')
const { Transform } = require('stream')

// 使用流处理大文件
function processLargeFile(inputPath: string, outputPath: string) {
  const readStream = fs.createReadStream(inputPath)
  const writeStream = fs.createWriteStream(outputPath)

  const transformStream = new Transform({
    transform(chunk, encoding, callback) {
      // 处理数据块
      const processed = processChunk(chunk)
      callback(null, processed)
    },
  })

  readStream
    .pipe(transformStream)
    .pipe(writeStream)
    .on('finish', () => {
      console.log('文件处理完成')
    })
}
```

## Performance techniques

### Multiple processes

The cluster module can run workers across CPU cores. A supervisor can replace workers after they exit.

```typescript
const cluster = require('cluster')
const numCPUs = require('os').cpus().length

if (cluster.isMaster) {
  console.log(`主进程 ${process.pid} 正在运行`)

  // 衍生工作进程
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork()
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(`工作进程 ${worker.process.pid} 已退出`)
    cluster.fork() // 重启工作进程
  })
} else {
  // 工作进程
  require('./app')
  console.log(`工作进程 ${process.pid} 已启动`)
}
```

### Connection pools

Reuse database connections and release each acquired connection in a finally block. Size the pool for the database and workload.

```typescript
const mysql = require('mysql2/promise')

class DatabasePool {
  private pool: mysql.Pool

  constructor() {
    this.pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'password',
      database: 'mydb',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      acquireTimeout: 60000,
      timeout: 60000,
    })
  }

  async query(sql: string, params?: any[]) {
    const connection = await this.pool.getConnection()
    try {
      const [rows] = await connection.execute(sql, params)
      return rows
    } finally {
      connection.release()
    }
  }
}
```

### Caching

A time-to-live bounds how long cached values remain valid. Consider invalidation and memory limits.

```typescript
const NodeCache = require('node-cache')
const cache = new NodeCache({ stdTTL: 600 }) // 10分钟过期

class CacheService {
  static get(key: string) {
    return cache.get(key)
  }

  static set(key: string, value: any, ttl?: number) {
    return cache.set(key, value, ttl)
  }

  static del(key: string) {
    return cache.del(key)
  }
}

// 使用示例
async function getUserData(userId: string) {
  const cacheKey = `user:${userId}`
  let userData = CacheService.get(cacheKey)

  if (!userData) {
    userData = await fetchUserFromDatabase(userId)
    CacheService.set(cacheKey, userData, 300) // 5分钟缓存
  }

  return userData
}
```

## Monitoring and debugging

Measure elapsed time to identify slow operations.

```typescript
const perf_hooks = require('perf_hooks')

// 监控函数执行时间
function measurePerformance(fn: Function) {
  return async (...args: any[]) => {
    const start = perf_hooks.performance.now()
    const result = await fn(...args)
    const end = perf_hooks.performance.now()

    console.log(`函数执行时间: ${end - start} 毫秒`)
    return result
  }
}

// 使用示例
const optimizedFunction = measurePerformance(async (data: any) => {
  // 执行一些操作
  return processData(data)
})
```

Handle errors and arrange graceful shutdown. Uncaught exceptions generally require terminating the process after cleanup.

```typescript
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err)
  // 优雅关闭
  process.exit(1)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的 Promise 拒绝:', reason)
})

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到 SIGTERM 信号，开始优雅关闭...')
  server.close(() => {
    console.log('服务器已关闭')
    process.exit(0)
  })
})
```

## Asynchronous work

Promise.all rejects on the first rejection. Promise.allSettled lets callers inspect partial failures. Limit concurrency when a downstream service has a capacity constraint.

```typescript
// 使用 Promise.all 并行处理
async function processMultipleRequests(urls: string[]) {
  const promises = urls.map((url) => fetch(url))
  const results = await Promise.all(promises)
  return results
}

// 使用 Promise.allSettled 处理部分失败
async function processWithFallback(urls: string[]) {
  const promises = urls.map((url) => fetch(url))
  const results = await Promise.allSettled(promises)

  return results.map((result) => {
    if (result.status === 'fulfilled') {
      return result.value
    } else {
      return null // 处理失败的情况
    }
  })
}
```

## Resource management

Track and release connections and file handles when work finishes.

```typescript
class ResourceManager {
  private resources: Set<any> = new Set()

  add(resource: any) {
    this.resources.add(resource)
  }

  remove(resource: any) {
    this.resources.delete(resource)
  }

  cleanup() {
    this.resources.forEach((resource) => {
      if (resource.close) resource.close()
      if (resource.destroy) resource.destroy()
    })
    this.resources.clear()
  }
}
```

Measure before optimizing and monitor changes under representative load.
