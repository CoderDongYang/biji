const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('开始填充数据...');

  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.snippetTag.deleteMany();
  await prisma.snippet.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  const users = [];
  for (let i = 1; i <= 3; i++) {
    const user = await prisma.user.create({
      data: {
        username: `user${i}`,
        email: `user${i}@example.com`,
        password: await bcrypt.hash('123456', 10),
      },
    });
    users.push(user);
  }
  console.log(`创建了 ${users.length} 个用户`);

  const tagNames = ['算法', '工具函数', 'React', 'Node.js', 'CSS', '性能优化', '设计模式', 'TypeScript', 'API', '数据库'];
  const tagRecords = [];
  for (const name of tagNames) {
    const tag = await prisma.tag.create({ data: { name } });
    tagRecords.push(tag);
  }
  console.log(`创建了 ${tagRecords.length} 个标签`);

  const snippetsData = [
    {
      title: '防抖函数',
      description: '前端常用的防抖函数实现，用于限制高频触发的事件',
      code: `function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 使用示例
const handleSearch = debounce((query) => {
  console.log('搜索:', query);
}, 500);`,
      language: 'javascript',
    },
    {
      title: '快速排序',
      description: '经典的快速排序算法实现',
      code: `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

# 使用示例
print(quicksort([3, 6, 8, 10, 1, 2, 1]))`,
      language: 'python',
    },
    {
      title: '自定义 Hook：useLocalStorage',
      description: 'React 自定义 Hook，方便地将状态同步到 localStorage',
      code: `import { useState, useEffect } from 'react';

function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;`,
      language: 'javascript',
    },
    {
      title: 'Express 中间件：请求日志',
      description: '一个简单的 Express 请求日志中间件',
      code: `const logger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(\`\${req.method} \${req.originalUrl} \${res.statusCode} - \${duration}ms\`);
  });
  next();
};

module.exports = logger;`,
      language: 'javascript',
    },
    {
      title: 'CSS 渐变边框',
      description: '使用 CSS 实现渐变边框效果',
      code: `.gradient-border {
  position: relative;
  background: white;
  border-radius: 12px;
  padding: 2px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.gradient-border > .inner {
  background: white;
  border-radius: 10px;
  padding: 24px;
}

/* 或者使用 outline + border-image */
.gradient-border-alt {
  border: 2px solid;
  border-image: linear-gradient(135deg, #667eea, #764ba2) 1;
  padding: 24px;
}`,
      language: 'css',
    },
    {
      title: 'Go HTTP 服务器',
      description: 'Go 语言简单的 HTTP 服务器示例',
      code: `package main

import (
    "encoding/json"
    "log"
    "net/http"
)

type Response struct {
    Message string \`json:"message"\`
}

func handler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(Response{Message: "Hello, World!"})
}

func main() {
    http.HandleFunc("/api/hello", handler)
    log.Println("Server starting on :8080")
    log.Fatal(http.ListenAndServe(":8080", nil))
}`,
      language: 'go',
    },
    {
      title: 'TypeScript 泛型工具类型',
      description: '常用的 TypeScript 泛型工具类型',
      code: `type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

type PickByType<T, ValueType> = {
  [Key in keyof T as T[Key] extends ValueType ? Key : never]: T[Key];
};

// 使用示例
interface User {
  id: number;
  name: string;
  email?: string;
  settings?: {
    theme?: string;
    lang?: string;
  };
}

type PartialUser = DeepPartial<User>;
type RequiredUser = DeepRequired<User>;
type StringFields = PickByType<User, string>;`,
      language: 'typescript',
    },
    {
      title: 'Rust 迭代器',
      description: 'Rust 中迭代器的常见用法',
      code: `fn main() {
    let numbers = vec![1, 2, 3, 4, 5];

    let sum: i32 = numbers.iter().sum();
    println!("Sum: {}", sum);

    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Doubled: {:?}", doubled);

    let evens: Vec<&i32> = numbers.iter().filter(|x| *x % 2 == 0).collect();
    println!("Evens: {:?}", evens);

    let product: i32 = numbers.iter().fold(1, |acc, x| acc * x);
    println!("Product: {}", product);
}`,
      language: 'rust',
    },
  ];

  for (let i = 0; i < snippetsData.length; i++) {
    const data = snippetsData[i];
    const author = users[i % users.length];
    const snippetTags = tagRecords.slice(i % 3, (i % 3) + 2);

    await prisma.snippet.create({
      data: {
        ...data,
        authorId: author.id,
        tags: {
          create: snippetTags.map((tag) => ({
            tag: { connect: { id: tag.id } },
          })),
        },
      },
    });
  }
  console.log(`创建了 ${snippetsData.length} 个代码片段`);

  for (let i = 0; i < 5; i++) {
    const snippet = await prisma.snippet.findFirst({ skip: i });
    const commenter = users[(i + 1) % users.length];
    if (snippet && commenter) {
      await prisma.comment.create({
        data: {
          content: i % 2 === 0
            ? `很棒的代码！学到了不少东西 👍`
            : `这个 \`debounce\` 的实现简洁明了，感谢分享！`,
          snippetId: snippet.id,
          authorId: commenter.id,
        },
      });
    }
  }
  console.log('创建了示例评论');

  for (let i = 0; i < 4; i++) {
    const snippet = await prisma.snippet.findFirst({ skip: i });
    const liker = users[(i + 2) % users.length];
    if (snippet && liker) {
      await prisma.like.create({
        data: {
          snippetId: snippet.id,
          userId: liker.id,
        },
      });
    }
  }
  console.log('创建了示例点赞');

  console.log('数据填充完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
