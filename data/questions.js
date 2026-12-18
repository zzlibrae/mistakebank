/* Python 错题库数据
 *
 * 新增一道错题：复制下面任意一个对象，填好各字段即可，页面会自动按 difficulty 排序。
 * difficulty: 1 入门 / 2 基础 / 3 进阶 / 4 较高 / 5 困难
 * topics: 知识框架板块，取值见 app.js 的 TOPICS（types/strings/lists/tuples/dicts/io/flow/functions/recursion/modules/oop/iterators），可写多个。
 * 文本字段支持简易 Markdown：```python 围栏代码块、`行内代码`、**粗体**、"- " 列表、空行分段。
 * output 字段是这段代码的真实运行结果（用 ```console 围栏），不要凭记忆写。
 * correct.naive 字段是只用 for / if / append / range 能写出来的版本，方便对照理解。
 */
window.PY_QUESTIONS = [
  {
    id: "py-001",
    topics: ["types"],
    title: "浮点数相加为什么不等于预期值",
    difficulty: 1,
    tags: ["数值精度", "float", "Decimal"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "用浮点数算金额，然后判断结果是不是 `0.3`：\n\n```python\nprice = 0.1 + 0.2\nif price == 0.3:\n    print(\"ok\")\nelse:\n    print(\"fail\")\n```\n\n会输出 `ok` 还是 `fail`？",
    wrong: {
      body: "直接写 `0.1 + 0.2`，再用 `==` 和字面量 `0.3` 比较，以为小数运算和数学课本上一样精确。",
      code: "price = 0.1 + 0.2\nprint(price == 0.3)"
    },
    cause: "`0.1`、`0.2` 这些十进制小数在二进制里没有精确表示，存进 float 时已经舍入过一次。相加得到的真实值是 `0.30000000000000004`，和字面量 `0.3` 舍入后的值不是同一个 float，`==` 比的是二进制值，所以为假。",
    output: ">>> 0.1 + 0.2 == 0.3\nFalse\n>>> repr(0.1 + 0.2)\n'0.30000000000000004'\n>>> Decimal(\"0.1\") + Decimal(\"0.2\") == Decimal(\"0.3\")\nTrue\n>>> Decimal(0.1)          # 用 float 构造，误差被一起带进来\nDecimal('0.1000000000000000055511151231257827021181583404541015625')",
    gaps: [
      { point: "二进制小数的表示限制", detail: "只有分母是 2 的幂的小数才能精确表示，`0.1` 换成二进制是无限循环的。" },
      { point: "浮点比较的正确姿势", detail: "判断“近似相等”要用 `math.isclose()` 或者容差比较，不要用 `==`。" },
      { point: "金额该用什么类型", detail: "钱用 `decimal.Decimal`（必须从字符串构造）或者整数分，别用 float。" }
    ],
    correct: {
      body: "涉及金额就用 `Decimal`；只想判断“差不多相等”就用 `math.isclose`。",
      code: "from decimal import Decimal\nimport math\n\nprice = Decimal(\"0.1\") + Decimal(\"0.2\")\nprint(price == Decimal(\"0.3\"))          # True\n\nprint(math.isclose(0.1 + 0.2, 0.3, rel_tol=1e-12))  # True",
      naive: "# 不想引入 Decimal 时，比较两数是否“足够接近”\na = 0.1 + 0.2\nb = 0.3\nif abs(a - b) < 1e-9:\n    print(\"ok\")\nelse:\n    print(\"fail\")",
      note: "`Decimal(0.1)` 会把 float 的误差一起带进来，必须写成字符串 `Decimal(\"0.1\")`。"
    }
  },
  {
    id: "py-002",
    topics: ["flow", "types"],
    title: "0、空字符串、空列表都被当成 False",
    difficulty: 1,
    tags: ["真值判断", "None", "if 判断"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "`count` 表示购买数量，允许是 `0`（就是不买）。要求只有**没给值**的时候才用默认数量 `10`：\n\n```python\ndef buy(count):\n    ...\n\nbuy(0)   # 期望 0\nbuy()    # 期望 50\n```\n\n默认值的判断该怎么写？",
    wrong: {
      body: "用 `if not count:` 来识别“有没有给值”。",
      code: "def buy(count):\n    if not count:\n        count = 10\n    return count * 5\n\nprint(buy(0))"
    },
    cause: "Python 里 `0`、`0.0`、`\"\"`、`[]`、`{}`、`None`、`False` 的布尔值都是假。`not count` 分不出“给了 0”和“没给值”，于是合法的 `0` 被当成缺省覆盖掉了，`buy(0)` 返回 `50`。",
    output: ">>> bool(0), bool(0.0), bool(\"\"), bool([]), bool({}), bool(None), bool(False)\n(False, False, False, False, False, False, False)\n>>> bool(\"0\")        # 非空字符串，哪怕内容是 0 也是 True\nTrue\n>>> buy(0)           # 错误写法\n50\n>>> buy(0)           # 正确写法\n0",
    gaps: [
      { point: "Falsy 值清单", detail: "零值、空容器、空字符串、None 在布尔上下文里全是 False。" },
      { point: "`is None` 和 `not x` 的语义差别", detail: "问“有没有值”用 `is None`；问“值是不是空的”才用 `not x`。" },
      { point: "哨兵默认值", detail: "要表达“未提供”，就把形参默认值写成 `None`，再在函数体里判断。" }
    ],
    correct: {
      body: "默认值写 `None` 当哨兵，用 `is None` 判断。",
      code: "def buy(count=None):\n    if count is None:\n        count = 10\n    return count * 5\n\nprint(buy(0))   # 0\nprint(buy())    # 50",
      note: "如果参数根本没有默认值、调用方一定会传，就不需要这个判断；`is None` 只在“允许不传”时才有意义。"
    }
  },
  {
    id: "py-003",
    topics: ["lists"],
    title: "pop 删的是位置，remove 删的是值",
    difficulty: 1,
    tags: ["列表", "pop", "remove"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "`nums = [10, 20, 30]`，现在要**删掉数值 1**… 不对，是要删掉值为 `20` 的那个元素。以下两种写法分别删掉了什么？\n\n```python\nnums = [10, 20, 30]\nnums.pop(1)\n```\n\n```python\nnums = [10, 20, 30]\nnums.remove(30)\n```",
    wrong: {
      body: "以为 `pop(1)` 是“把值为 1 的元素删掉”，或者以为 `remove` 和 `pop` 只差一个名字。",
      code: "nums = [10, 20, 30]\nnums.pop(1)\nprint(nums)\n\nnums = [10, 20, 30]\nnums.remove(99)"
    },
    cause: "`pop(i)` 的参数是**下标**，`pop(1)` 删掉下标 1 的元素（值 `20`），并且把被删的值当返回值；`remove(v)` 的参数是**值**，删掉第一个等于 `v` 的元素，没有返回值。传错类型就变成：`pop(5)` 下标越界抛 `IndexError`，`remove(99)` 值不存在抛 `ValueError`。",
    output: ">>> nums = [10, 20, 30]; nums.pop(1); nums\n[10, 30]\n>>> nums = [10, 20, 30]; nums.remove(30); nums\n[10, 20]\n>>> nums = [10, 20]; nums.pop(5)\nIndexError: pop index out of range\n>>> nums = [10, 20]; nums.remove(99)\nValueError: list.remove(x): x not in list",
    gaps: [
      { point: "下标和值不能混", detail: "`pop` / 索引 `nums[i]` 用下标；`remove` / `in` 判断用值。" },
      { point: "返回值不一样", detail: "`pop(i)` 返回被删的元素，`remove(v)` 返回 `None`，别写 `x = nums.remove(3)`。" },
      { point: "`in` 判断值，`index` 找下标", detail: "想知道“有没有”用 `v in nums`；想知道“在第几个”用 `nums.index(v)`。" }
    ],
    correct: {
      body: "按值删除就用 `remove`，按下标删除就用 `pop`，两者别写串。",
      code: "nums = [10, 20, 30]\nnums.remove(20)          # 按值删\nprint(nums)              # [10, 30]\n\nnums = [10, 20, 30]\nlast = nums.pop()        # 按下标删（默认最后一个），并拿到值\nprint(last, nums)        # 30 [10, 20]",
      naive: "# 只会 for / if / append 也能按值删：收集要保留的元素\ntarget = 20\nresult = []\nfor x in nums:\n    if x != target:\n        result.append(x)\nprint(result)   # [10, 30]",
      note: "`remove` 只删**第一个**匹配项，重复元素要全删时得用上面的循环写法或列表推导。"
    }
  },
  {
    id: "py-004",
    topics: ["lists"],
    title: "乘法批量构造的嵌套列表，其实是同一个引用",
    difficulty: 2,
    tags: ["可变对象", "引用语义", "列表"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "要一个 3 行的二维列表，每行各自独立空着，改第 0 行不该影响第 1、2 行：\n\n```python\nrows = [[]] * 3\nrows[0].append(1)\nprint(rows)\n```\n\n输出是什么？",
    wrong: {
      body: "用 `[[]] * 3` 或 `[[0] * 3] * 3` 批量造嵌套容器。",
      code: "rows = [[]] * 3\nrows[0].append(1)\nprint(rows)\nprint(rows[0] is rows[1])"
    },
    cause: "`*` 只复制**引用**，不复制对象。三个位置指向同一个内层列表，所以动一个等于动三个。`a = b = []` 让两个名字共享同一个列表，是同一个原因。",
    output: ">>> rows = [[]] * 3; rows[0].append(1); rows\n[[1], [1], [1]]\n>>> rows[0] is rows[1]\nTrue\n>>> a = b = []\na.append(1); (a, b)\n([1], [1])\n>>> rows = [[] for _ in range(3)]; rows[0].append(1); rows\n[[1], [], []]",
    gaps: [
      { point: "赋值只绑定名字，不复制对象", detail: "`a = b` 之后两者永远指同一对象，可变对象的修改互相看得见。" },
      { point: "`is` 判断对象身份", detail: "查“是不是同一个东西”用 `is`，`==` 只比内容相等。" },
      { point: "要独立对象就用循环或推导式新建", detail: "每转一圈都执行一次 `[]`，才能得到 3 个不同对象。" }
    ],
    correct: {
      body: "每次新建一个内层列表。",
      code: "rows = [[] for _ in range(3)]\nrows[0].append(1)\nprint(rows)                    # [[1], [], []]\nprint(rows[0] is rows[1])      # False",
      naive: "rows = []\nfor i in range(3):\n    rows.append([])     # 这一行每次都新建一个空列表\nrows[0].append(1)\nprint(rows)             # [[1], [], []]"
    }
  },
  {
    id: "py-005",
    topics: ["lists"],
    title: "遍历列表时删除元素会漏项",
    difficulty: 2,
    tags: ["列表", "迭代", "原地修改"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "从列表里删掉所有偶数：\n\n```python\nnums = [2, 4, 6, 7]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)\n```\n\n结果是 `[7]` 吗？",
    wrong: {
      body: "在被遍历的那个列表上直接 `remove`。",
      code: "nums = [2, 4, 6, 7]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)"
    },
    cause: "`for` 背后的迭代器是按**下标**往后走的。删掉 `2` 之后，后面的元素整体前移一位，而下标已经走到下一个位置，于是紧跟在被删元素后面的那一项被跳过——`4` 就是这么留下的。",
    output: ">>> nums = [2, 4, 6, 7] → 逐步走\n下标0 读到 2，删掉 → nums=[4, 6, 7]\n下标1 读到 6，删掉 → nums=[4, 7]   (4 前移到下标0，被跳过)\n下标2 越界，循环结束\n结果：[4, 7]        # 偶数 4 没删掉\n\n>>> nums = [1, 2, 3, 4, 5, 6]  → [1, 3, 5]   # 这次“碰巧”对了\n>>> [n for n in [2, 4, 6, 7] if n % 2 != 0]  → [7]",
    gaps: [
      { point: "边遍历边改序列是危险操作", detail: "字典同理，遍历时增删键会抛 `RuntimeError: dictionary changed size during iteration`。" },
      { point: "改成“收集要保留的”而不是“删掉不要的”", detail: "新建一个列表装符合条件的元素，原列表不动，逻辑一眼看得清。" },
      { point: "必须原地改时用 `nums[:] = ...`", detail: "切片赋值把内容换掉但对象不变，外面拿着这个列表的人也能看到更新。" }
    ],
    correct: {
      body: "遍历一份拷贝，或者干脆新建列表。",
      code: "nums = [2, 4, 6, 7]\nnums = [n for n in nums if n % 2 != 0]\nprint(nums)     # [7]",
      naive: "nums = [2, 4, 6, 7]\nresult = []\nfor n in nums:\n    if n % 2 != 0:\n        result.append(n)\nprint(result)      # [7]\n\n# 想保留原来的列表对象，就把新内容装回去\nnums[:] = result",
      note: "另一个安全写法是从后往前删：`for i in range(len(nums) - 1, -1, -1)`，前面的元素下标不受影响，但可读性不如上面的新建列表。"
    }
  },
  {
    id: "py-006",
    topics: ["io", "dicts"],
    title: "一行嵌套调用看不懂：split / int / set / sorted",
    difficulty: 2,
    tags: ["输入处理", "set", "sorted", "map"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "一行输入 `3 1 2 1 3`，要求输出**去重后从小到大**的结果 `1 2 3`。有人写成一行：\n\n```python\nprint(*sorted(set(map(int, input().split()))))\n```\n\n请说明从里到外每一步分别得到什么，以及 `print(*...)` 能不能换成别的写法。",
    wrong: {
      body: "直接背下这一行，但不清楚每层做了什么；换一种输入就写不出来。另外 `split(\" \")` 和 `split()` 混用。",
      code: "raw = \"3 1 2 1 3  \"\nprint(raw.split(\" \"))    # 末尾空格会产出空字符串\nnums = sorted(set(raw.split()))    # 忘了转 int，按字符串排序"
    },
    cause: "`split(\" \")` 按单个空格严格切分，行尾多一个空格就会切出 `''`；`split()` 不带参数会按任意空白切并丢掉空串，处理 OJ 输入更安全。`set` 只有在元素已经是 `int` 时才是数值去重，字符串集合排序会变成 `'1' < '2' < '3'` 的字典序，遇到 `10` 就排到 `2` 前面。",
    output: ">>> raw = \"3 1 2 1 3  \"\n>>> raw.split(\" \")\n['3', '1', '2', '1', '3', '', '']\n>>> raw.split()\n['3', '1', '2', '1', '3']\n>>> [int(x) for x in raw.split()]\n[3, 1, 2, 1, 3]\n>>> sorted(set([3, 1, 2, 1, 3]))\n[1, 2, 3]\n>>> sorted(set(raw.split()))        # 忘了转 int\n['1', '2', '3']\n>>> sorted(set(\"10 2\".split()))     # 字符串序，10 排在 2 前面\n['10', '2']",
    gaps: [
      { point: "`split()` 与 `split(\" \")` 的区别", detail: "无参数版本按任意空白切分且忽略空串，处理行尾空格更稳。" },
      { point: "嵌套调用要从里往外读", detail: "`map(int, raw.split())` → 得到整数 → `set(...)` 去重 → `sorted(...)` 出列表，一层一层拆开看中间值。" },
      { point: "`print(*列表)` 只是展开参数", detail: "等价于 `print(列表[0], 列表[1], ...)`，输出用空格分隔；不熟就用 `\" \".join(...)`。" },
      { point: "`set` 无序，要排序必须再 `sorted`", detail: "`set` 不保留顺序，`sorted` 返回新列表。" }
    ],
    correct: {
      body: "先只用工具循环把每一步写清楚，再考虑压缩成一行。",
      code: "raw = input()                 # \"3 1 2 1 3\"\ntokens = raw.split()          # ['3', '1', '2', '1', '3']\nnums = []\nfor t in tokens:\n    nums.append(int(t))       # [3, 1, 2, 1, 3]\nuniq = sorted(set(nums))      # [1, 2, 3]\nprint(\" \".join(str(x) for x in uniq))",
      naive: "# 连 set / sorted 都先不用：手工去重 + 手工排序\nraw = \"3 1 2 1 3\"\ntokens = raw.split()\nuniq = []\nfor t in tokens:\n    v = int(t)\n    if v not in uniq:\n        uniq.append(v)\n\n# 冒泡排序，把小的换到前面\nfor i in range(len(uniq)):\n    for j in range(i + 1, len(uniq)):\n        if uniq[i] > uniq[j]:\n            uniq[i], uniq[j] = uniq[j], uniq[i]\n\nout = \"\"\nfor x in uniq:\n    out = out + str(x) + \" \"\nprint(out.strip())",
      note: "一行版 `print(*sorted(set(map(int, input().split()))))` 结果完全一样，`*` 只是把列表拆成多个参数传给 `print`，等价于 `print(1, 2, 3)`。"
    }
  },
  {
    id: "py-007",
    topics: ["lists"],
    title: "list.sort() 返回 None，不能接着切片",
    difficulty: 2,
    tags: ["列表", "内建函数", "副作用"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "排序后取分数最高的两个：\n\n```python\nscores = [3, 1, 4, 1, 5]\ntop = scores.sort(reverse=True)[:2]\nprint(top)\n```\n\n这段代码会怎样？",
    wrong: {
      body: "把 `sort()` 当成“返回排好序的列表”，直接接着切片。",
      code: "top = scores.sort(reverse=True)[:2]"
    },
    cause: "`list.sort()` 是**原地**排序，按 Python 约定返回 `None`，于是 `[:2]` 作用在 `None` 上抛 `TypeError`。`append`、`extend`、`reverse`、`dict.update` 是同一个约定：改了原对象就不返回新东西。",
    output: ">>> scores = [3, 1, 4, 1, 5]\n>>> scores.sort(reverse=True)[:2]\nTypeError: 'NoneType' object is not subscriptable\n>>> print([3, 1, 4].sort())\nNone\n>>> print([].append(1))\nNone\n>>> print(sorted([3, 1, 4, 1, 5], reverse=True)[:2])\n[5, 4]",
    gaps: [
      { point: "原地修改的方法统一返回 None", detail: "这个设计让“改原对象”和“返回新对象”在代码上一眼能分出来。" },
      { point: "`sorted()` 与 `list.sort()` 的差别", detail: "`sorted(可迭代对象)` 返回新列表，能接着切片；`sort()` 只有 list 有。" },
      { point: "副作用和返回值要分两句写", detail: "要原地排序就 `scores.sort(...)` 一句、`scores[:2]` 一句。" }
    ],
    correct: {
      body: "取前几名用 `sorted()`；需要原地排序就拆成两句。",
      code: "scores = [3, 1, 4, 1, 5]\ntop = sorted(scores, reverse=True)[:2]\nprint(top)          # [5, 4]\n\nscores.sort(reverse=True)\nprint(scores[:2])   # [5, 4]",
      naive: "# 手工排序 + 取前两个\nscores = [3, 1, 4, 1, 5]\nfor i in range(len(scores)):\n    for j in range(i + 1, len(scores)):\n        if scores[i] < scores[j]:        # 从大到小\n            scores[i], scores[j] = scores[j], scores[i]\n\ntop = []\nfor k in range(2):\n    top.append(scores[k])\nprint(top)   # [5, 4]"
    }
  },
  {
    id: "py-008",
    topics: ["functions"],
    title: "可变默认参数被所有调用共享",
    difficulty: 3,
    tags: ["函数参数", "可变对象", "默认值"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "每次调用都往一个“默认空列表”里追加一个元素，期望每次从空列表开始：\n\n```python\ndef add(item, bucket=[]):\n    bucket.append(item)\n    return bucket\n\nprint(add(1))\nprint(add(2))\n```\n\n两次分别输出什么？",
    wrong: {
      body: "直接把 `[]` 写成默认值，以为每次调用都会新建一个空列表。",
      code: "print(add(1))\nprint(add(2))"
    },
    cause: "默认值在 `def` 语句执行那一次就求值好了，那个列表对象挂在函数对象上。第二次调用时它已经含有 `[1]`，追加完就成了 `[1, 2]`。",
    output: ">>> add(1)\n[1]\n>>> add(2)\n[1, 2]        # 期望的是 [2]\n>>> add.__defaults__\n([1, 2],)      # 那个列表一直活在函数对象上\n>>> add(3)\n[1, 2, 3]",
    gaps: [
      { point: "默认参数的求值时机", detail: "默认值属于函数对象，不是每次调用重新创建，可以在 `add.__defaults__` 里看到它。" },
      { point: "可变对象作默认值的后果", detail: "list / dict / set 作默认值都会跨调用累积状态，字符串、数字之类不可变的看不出来。" },
      { point: "`None` + 函数体内新建", detail: "标准写法：默认 `None`，函数体里 `if bucket is None: bucket = []`。" }
    ],
    correct: {
      body: "默认值换成 `None`，函数体里再新建列表。",
      code: "def add(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n\nprint(add(1))   # [1]\nprint(add(2))   # [2]",
      note: "确实需要“多次调用累积”的缓存才用可变默认值，并且要在注释里写明这是故意的。"
    }
  },
  {
    id: "py-009",
    topics: ["dicts", "lists"],
    title: "浅拷贝只复制一层，嵌套列表仍然共享",
    difficulty: 3,
    tags: ["拷贝", "字典", "可变对象"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "复制一份配置，之后改副本里的嵌套列表，不该影响原件：\n\n```python\nimport copy\n\nconf = {\"name\": \"app\", \"ports\": [80, 443]}\nbackup = copy.copy(conf)\nbackup[\"ports\"].append(8080)\nprint(conf[\"ports\"])\n```\n\n原件变了吗？",
    wrong: {
      body: "以为 `copy.copy()`、`dict.copy()`、`list()`、切片能把整棵树复制下来。",
      code: "backup = copy.copy(conf)\nbackup[\"ports\"].append(8080)\nprint(conf[\"ports\"])"
    },
    cause: "浅拷贝只新建**最外层**容器，内层元素按引用搬过去。`backup[\"ports\"]` 和 `conf[\"ports\"]` 还是同一个列表，`is` 一比就露馅。",
    output: ">>> copy.copy(conf)[\"ports\"] is conf[\"ports\"]\nTrue\n>>> conf[\"ports\"]      # 浅拷贝后被副本修改影响\n[80, 443, 8080]\n>>> copy.deepcopy(conf2)[\"ports\"] is conf2[\"ports\"]\nFalse\n>>> conf2[\"ports\"]     # deepcopy 之后\n[80, 443]\n>>> conf3[\"ports\"]     # 只手动复制那一层\n[80, 443]",
    gaps: [
      { point: "可变与不可变对象", detail: "浅拷贝对 int / str / tuple 这类不可变值是安全的，对嵌套容器不安全。" },
      { point: "这些写法全是浅拷贝", detail: "`d.copy()`、`list(x)`、`x[:]`、`copy.copy(x)`、`{**d}` 都只复制一层。" },
      { point: "`deepcopy` 的代价", detail: "递归复制整棵树，明显更慢，还要处理循环引用；只隔离某一个字段时手动复制那层更省。" }
    ],
    correct: {
      body: "整棵树都要独立就用 `deepcopy`；只想隔离某个字段就手动复制那一层。",
      code: "import copy\n\nconf = {\"name\": \"app\", \"ports\": [80, 443]}\nbackup = copy.deepcopy(conf)\nbackup[\"ports\"].append(8080)\nprint(conf[\"ports\"])      # [80, 443]\n\n# 只隔离 ports\nconf3 = {\"name\": \"app\", \"ports\": [80, 443]}\nbackup3 = {**conf3, \"ports\": conf3[\"ports\"].copy()}\nbackup3[\"ports\"].append(8080)\nprint(conf3[\"ports\"])     # [80, 443]",
      naive: "# 不 import copy，手工把嵌套结构重建一遍\nconf = {\"name\": \"app\", \"ports\": [80, 443]}\nbackup = {}\nfor key in conf:\n    value = conf[key]\n    if type(value) is list:\n        new_list = []\n        for item in value:\n            new_list.append(item)\n        backup[key] = new_list\n    else:\n        backup[key] = value\nbackup[\"ports\"].append(8080)\nprint(conf[\"ports\"])      # [80, 443]"
    }
  },
  {
    id: "py-010",
    topics: ["oop"],
    title: "类属性是列表时，实例里的 append 改到了类上",
    difficulty: 4,
    tags: ["面向对象", "属性查找", "可变对象"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "每个学生应有自己的作业列表：\n\n```python\nclass Student:\n    homework = []\n\n    def add(self, item):\n        self.homework.append(item)\n\na, b = Student(), Student()\na.add(\"math\")\nprint(b.homework)\n```\n\n`b` 也看到作业了吗？",
    wrong: {
      body: "以为 `self.homework.append(...)` 会自动给这个实例建一个属性。",
      code: "a.add(\"math\")\nprint(b.homework)"
    },
    cause: "属性查找顺序是「实例自己的字典 → 类 → 基类」。实例上从来没有写过 `homework`，于是读到了类属性，`append` 就原地改掉了类上那一个唯一的列表，所有实例共享。只有 `self.xxx = ...` 这种**赋值**才会在实例上新建属性。",
    output: ">>> a.add(\"math\"); b.homework\n['math']\n>>> Student.homework            # 改的是类上那一个列表\n['math']\n>>> a.homework is Student.homework\nTrue\n\n>>> 改成 __init__ 里初始化后\n>>> a.add(\"math\"); b.homework\n[]",
    gaps: [
      { point: "`self.x = v` 与 `self.x.append(v)` 的差别", detail: "前者写入实例字典，后者是先读（读到类属性）再原地改。" },
      { point: "类属性适合放什么", detail: "适合放常量、方法、所有实例共享的计数器；每个实例独有的可变状态放 `__init__`。" },
      { point: "`__init__` 是每个实例各跑一次", detail: "`self.homework = []` 写在 `__init__` 里，新建对象时才会各得一个空列表。" }
    ],
    correct: {
      body: "在 `__init__` 里为每个实例新建列表。",
      code: "class Student:\n    def __init__(self):\n        self.homework = []\n\n    def add(self, item):\n        self.homework.append(item)\n\na, b = Student(), Student()\na.add(\"math\")\nprint(b.homework)    # []\nprint(a.homework)    # ['math']"
    }
  },
  {
    id: "py-011",
    topics: ["functions"],
    title: "闭包捕获的是变量本身，不是当时的值",
    difficulty: 4,
    tags: ["闭包", "作用域", "lambda"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "生成 5 个函数，第 `i` 个把入参乘以 `i`：\n\n```python\nfuncs = [lambda x: x * i for i in range(5)]\nprint([f(1) for f in funcs])\n```\n\n期望 `[0, 1, 2, 3, 4]`，实际输出是什么？",
    wrong: {
      body: "以为列表推导里每转一圈，`i` 的当前值就被记进 lambda 里了。",
      code: "funcs = [lambda x: x * i for i in range(5)]\nprint([f(1) for f in funcs])"
    },
    cause: "lambda 里写的是**名字** `i`，调用时才去外层作用域查找。循环结束时 `i` 停在 `4`，五个函数读到的都是同一个变量，所以全是 `4`。",
    output: ">>> funcs = [lambda x: x * i for i in range(5)]\n>>> [f(1) for f in funcs]\n[4, 4, 4, 4, 4]\n>>> i\n4\n\n>>> funcs = [lambda x, i=i: x * i for i in range(5)]\n>>> [f(1) for f in funcs]\n[0, 1, 2, 3, 4]",
    gaps: [
      { point: "名字查找发生在调用时", detail: "顺序是 局部 → 外层函数 → 全局 → 内建（LEGB），lambda 里只存了个引用。" },
      { point: "默认参数在 def 时就求值", detail: "`lambda x, i=i:` 把当圈的 `i` 值固化进默认值，正好利用了 py-008 那条规律。" },
      { point: "`functools.partial` 预置参数", detail: "不想改函数签名时，用 `partial` 把参数固定下来，意图更明白。" }
    ],
    correct: {
      body: "用默认参数或 `partial` 把当次的值绑进去；更直白的办法是写一个普通工厂函数。",
      code: "funcs = [lambda x, i=i: x * i for i in range(5)]\nprint([f(1) for f in funcs])     # [0, 1, 2, 3, 4]\n\nfrom functools import partial\nfuncs = [partial(lambda x, i: x * i, i=i) for i in range(5)]",
      naive: "def make_mul(i):        # 每调一次就多一个自己的 i\n    def f(x):\n        return x * i\n    return f\n\nfuncs = []\nfor i in range(5):\n    funcs.append(make_mul(i))\n\nresult = []\nfor f in funcs:\n    result.append(f(1))\nprint(result)     # [0, 1, 2, 3, 4]"
    }
  },
  {
    id: "py-012",
    topics: ["iterators"],
    title: "生成器只能消费一次",
    difficulty: 5,
    tags: ["生成器", "迭代器", "惰性求值"],
    source: "示例题目 · 待替换为你的飞书文档错题",
    question: "先统计行数，再打印全部内容：\n\n```python\nlines = (line.strip() for line in open(\"data.txt\", encoding=\"utf-8\"))\nprint(sum(1 for _ in lines))\nprint(list(lines))\n```\n\n`data.txt` 里有 3 行，第二行为什么是空的？",
    wrong: {
      body: "把生成器表达式当成列表，以为能反复遍历。",
      code: "print(sum(1 for _ in lines))\nprint(list(lines))\nprint(list(map(str.upper, lines)))"
    },
    cause: "生成器是**一次性**迭代器，走到结尾就耗尽了，不会自动回到开头。第一句把三行读完后，第二句、第三句拿到的都是空列表。`map`、`filter`、`zip`、文件对象都一样。",
    output: "# data.txt 内容：alpha / beta / gamma（3 行）\n>>> sum(1 for _ in lines)\n3\n>>> list(lines)\n[]\n>>> list(map(str.upper, lines))\n[]\n\n>>> 物化成列表之后\n>>> len(lines)\n3\n>>> lines\n['alpha', 'beta', 'gamma']\n>>> list(map(str.upper, lines))\n['ALPHA', 'BETA', 'GAMMA']",
    gaps: [
      { point: "可迭代对象 vs 迭代器", detail: "list 每次 `iter()` 都给一个新的迭代器，所以能重复遍历；迭代器的 `__iter__` 返回自己，只有一次机会。" },
      { point: "要多次用就先物化", detail: "`list(...)` 存下来，代价是占内存。" },
      { point: "`with open(...)` 管资源", detail: "`open()` 写在生成器表达式里，文件句柄什么时候关就不由你控制了。" }
    ],
    correct: {
      body: "确定要多次使用就先读成列表；只想扫一趟、数据又很大，才保留生成器，并且只消费一次。",
      code: "with open(\"data.txt\", encoding=\"utf-8\") as fh:\n    lines = [line.strip() for line in fh]\n\nprint(len(lines))     # 3\nprint(lines)          # ['alpha', 'beta', 'gamma']\nprint(list(map(str.upper, lines)))   # ['ALPHA', 'BETA', 'GAMMA']",
      naive: "lines = []\nfh = open(\"data.txt\", encoding=\"utf-8\")\nfor line in fh:\n    lines.append(line.strip())\nfh.close()\n\nprint(len(lines))\nprint(lines)",
      note: "需要“既能反复遍历又省内存”时，把生成器封装成函数，每次遍历都重新调用它，例如 `for line in iter_lines(path):`。"
    }
  },
  {
    id: "py-013",
    topics: ["io", "iterators"],
    title: "map 不是列表：不能用下标，也只能遍历一次",
    difficulty: 2,
    tags: ["输入处理", "map", "迭代器", "list"],
    source: "计概 OJ · 中间点问题",
    question: `输入一个正整数 n，第二行输入 n 个整数。把最小值与最大值的平均值附近落在原数组中的整数称为“中间点”：两数之和为偶数时只有一个候选中点，为奇数时有左右两个候选中点。只要任一候选值在原数组中出现，就输出 YES，否则输出 NO。

例如 \`1 -2 2 5 -6 9\` 的最小值是 -6、最大值是 9，和为 3，候选中点是 1 和 2；它们都在数组中，所以输出 YES。`,
    wrong: {
      body: `我想用 map 读入整数，用 \`/\` 算平均值，再用 \`isinstance(mid, int)\` 判断它是不是整数；最后在 s 里查找中间点。运行时直接报 Runtime Error。`,
      code: `n = int(input())
s = map(int, input().split())
min1 = s[1]
max1 = s[1]
for i in s:
    min1 = min(min1, i)
    max1 = max(max1, i)

mid = (min1 + max1) / 2
if isinstance(mid, int):
    if mid in s:
        print("YES")
    else:
        print("NO")
else:
    mid1 = mid + 0.5
    mid2 = mid - 0.5
    if mid1 in s or mid2 in s:
        print("YES")
    else:
        print("NO")`
    },
    cause: `第一处报错是 \`s[1]\`。\`map(...)\` 返回的是**惰性迭代器**，不是列表，不能用 \`s[下标]\` 取元素。把这一行改成 \`list(...)\` 才能支持下标，也才能反复查找。

后面还藏着两个问题：\`for i in s\` 会把 map 迭代器耗尽，后面的 \`mid in s\` 就查不到原来的元素；而 \`/\` 永远返回 float，所以 \`(1+3)/2\` 得到 \`2.0\`，\`isinstance(mid, int)\` 仍是 False。

另外，列表下标从 0 开始，求最小值、最大值应从 \`s[0]\` 初始化；用 \`s[1]\` 在 n = 1 时会越界。`,
    output: `s[1] -> TypeError: 'map' object is not subscriptable
(1 + 3) / 2 = 2.0
isinstance(mid, int) = False
for 循环后，1 in s = False
list(map(int, ...)) = [1, -2, 2, 5, -6, 9]`,
    gaps: [
      {
        point: "map 返回迭代器，不是列表",
        detail: "需要下标访问或多次使用时写 `s = list(map(int, input().split()))`。"
      },
      {
        point: "迭代器只能顺着消费一次",
        detail: "for 循环遍历完 map 后，它就空了；转成 list 后才能重复执行 `in` 查找。"
      },
      {
        point: "/ 与 // 的结果类型不同",
        detail: "`/` 总是得到 float；整数整除用 `//`。判断和是否为偶数可直接用 `total % 2 == 0`。"
      },
      {
        point: "用整数和表示两个候选中点",
        detail: "令 `total = min1 + max1`。total 为偶数时候选是 `total // 2`；为奇数时是 `total // 2` 和 `total // 2 + 1`，无需浮点数。"
      }
    ],
    correct: {
      body: `先把 map 转成列表，一次保存全部输入。再用 \`total\` 的奇偶判断候选中点，全程只用整数，避免 \`/\` 产生 float。`,
      code: `n = int(input())
s = list(map(int, input().split()))

total = min(s) + max(s)
if total % 2 == 0:
    if total // 2 in s:
        print("YES")
    else:
        print("NO")
else:
    if total // 2 in s or total // 2 + 1 in s:
        print("YES")
    else:
        print("NO")`,
      naive: `n = int(input())
s = list(map(int, input().split()))

min1 = s[0]
max1 = s[0]
for i in s:
    min1 = min(min1, i)
    max1 = max(max1, i)

total = min1 + max1
if total % 2 == 0:
    if total // 2 in s:
        print("YES")
    else:
        print("NO")
else:
    if total // 2 in s or total // 2 + 1 in s:
        print("YES")
    else:
        print("NO")`,
      note: `已实测：样例 \`1 -2 2 5 -6 9\` 输出 YES；\`1 3\` 输出 NO；\`1 2\`、单个数 \`5\`、负数 \`-5 -4 -3 -2\` 均输出 YES。`
    }
  },
  {
    id: "py-014",
    topics: ["flow", "modules"],
    title: "一元二次方程求根：a 为负时两根顺序反了，还打出了 -0.00000",
    difficulty: 2,
    tags: ["条件分支", "math.sqrt", "格式化输出", "浮点数"],
    source: "计概 OJ · 一元二次方程求根",
    question: `已知一元二次方程 ax² + bx + c = 0（a ≠ 0），用求根公式求它的实根：

x1 = (-b + √(b² - 4ac)) / (2a)
x2 = (-b - √(b² - 4ac)) / (2a)

输入一行三个实数 a、b、c，按下面规则输出（结果精确到小数点后 5 位，数字、符号之间无空格）：

- 两个不相等的实根：\`x1=...;x2=...\`，其中要求 **x1 > x2**
- 两个相等的实根：\`x1=x2=...\`
- 无实根：\`no solution\`

样例：\`1 2 1\` 输出 \`x1=x2=-1.00000\`；\`1 3 2\` 输出 \`x1=-1.00000;x2=-2.00000\`；\`1 2 8\` 输出 \`no solution\`。`,
    wrong: {
      body: `按求根公式直接算出「加根号」和「减根号」的两个根，按公式里的顺序当成 x1、x2 输出；没有考虑 a < 0 时 2a 是负数，会把两个根的大小顺序颠倒。另外 b 被读成小数 0.0 时，\`-b\` 得到的是负零 \`-0.0\`，直接格式化会打成 \`-0.00000\`。`,
      code: `import math

a,b,c=map(float,input().split())
delta=b**2-4*a*c
if delta<0:
    print("no solution")
elif delta==0:
    x=(-b)/(2*a)
    print(f"x1=x2={x:.5f}")
elif delta>0:
    x1=(-b+math.sqrt(b**2-4*a*c))/(2*a)
    x2=(-b-math.sqrt(b**2-4*a*c))/(2*a)
    print(f"x1={x1:.5f};x2={x2:.5f}")`
    },
    cause: `三个分支和保留 5 位小数的格式都对，三组样例也能通过。问题藏在两个边界上。

**第一处：a < 0 时，公式算出来的两个根大小反了。** 除以 2a 时，a > 0 相当于除以正数，加根号的那个根更大；a < 0 时除以负数，大小关系翻过来，加根号的反而更小。以 \`-1 3 2\` 为例：delta = 3² - 4×(-1)×2 = 17，√17 ≈ 4.12311，2a = -2。你的 x1 = (-3 + 4.12311) ÷ (-2) = -0.56155，x2 = (-3 - 4.12311) ÷ (-2) = 3.56155，打出来是 \`x1=-0.56155;x2=3.56155\`，可题目要求 **x1 > x2**，正确结果应为 \`x1=3.56155;x2=-0.56155\`。解决办法是两根都算完以后比一下，如果 \`x1 < x2\` 就交换。

**第二处：-0.0 会打印成 -0.00000。** 输入 \`1 0 0\` 时，b 被 \`map(float, ...)\` 读成 float 的 \`0.0\`，\`-b\` 就是负零 \`-0.0\`，\`(-0.0) / (2 * a)\` 仍是 \`-0.0\`，而 \`f"{-0.0:.5f}"\` 会老老实实带上负号，输出 \`x1=x2=-0.00000\`。在 Python 里 \`-0.0 == 0\` 为 True，所以打印前写一句 \`if x == 0: x = 0.0\` 就能把它变回正零。两个实根的分支也要做同样的检查——例如 \`-1 -2 0\` 交换后会把 \`-0.0\` 放到 x1 的位置。

**小改进（不影响正确性）：** \`math.sqrt(b**2 - 4*a*c)\` 把 delta 又算了两遍，直接用已经算好的 \`math.sqrt(delta)\`；最后的 \`elif delta>0\` 在前两个分支都不成立时必然成立，写成 \`else\` 更清楚。`,
    output: `样例 1 2 1  ->  x1=x2=-1.00000          （通过）
样例 1 3 2  ->  x1=-1.00000;x2=-2.00000 （通过）
样例 1 2 8  ->  no solution            （通过）
输入 -1 3 2  ->  你的输出: x1=-0.56155;x2=3.56155    期望: x1=3.56155;x2=-0.56155
输入 -1 0 4  ->  你的输出: x1=-2.00000;x2=2.00000    期望: x1=2.00000;x2=-2.00000
输入 1 0 0   ->  你的输出: x1=x2=-0.00000            期望: x1=x2=0.00000
输入 -1 -2 0 ->  你的输出: x1=-2.00000;x2=-0.00000   期望: x1=0.00000;x2=-2.00000
f"{-0.0:.5f}" = '-0.00000'    -0.0 == 0 -> True`,
    gaps: [
      { point: "公式里的 x1、x2 不保证 x1 > x2", detail: "根的大小取决于 `2a` 的正负：`a > 0` 时加根号的根更大，`a < 0` 时反过来。算完两根后比较一下、必要时交换，最保险。" },
      { point: "浮点数有负零 -0.0", detail: "`-0.0` 和 `0` 相等，但格式化输出时会带负号。打印前做 `if x == 0: x = 0.0`。" },
      { point: "中间结果存进变量，别重复算", detail: "`delta = b ** 2 - 4 * a * c` 已经保存了判别式，`math.sqrt(delta)` 直接用它，以后改公式只改一处。" },
      { point: "分支写全：最后一段用 else", detail: "实数 delta 只有 <0、=0、>0 三种可能，前两个分支排除了，第三段写 `else:` 即可。" }
    ],
    correct: {
      body: `先算一次 delta 并保存。无实根、重根、两个实根分开处理；两个实根时把较大的那个放进 x1（必要时交换）；输出前把 -0.0 改写成 0.0。`,
      code: `import math

a, b, c = map(float, input().split())
delta = b ** 2 - 4 * a * c

if delta < 0:
    print("no solution")
elif delta == 0:
    x = (-b) / (2 * a)
    if x == 0:
        x = 0.0
    print(f"x1=x2={x:.5f}")
else:
    x1 = (-b + math.sqrt(delta)) / (2 * a)
    x2 = (-b - math.sqrt(delta)) / (2 * a)
    if x1 < x2:
        t = x1
        x1 = x2
        x2 = t
    if x1 == 0:
        x1 = 0.0
    if x2 == 0:
        x2 = 0.0
    print(f"x1={x1:.5f};x2={x2:.5f}")`,
      naive: `import math

line = input().split()
a = float(line[0])
b = float(line[1])
c = float(line[2])

delta = b ** 2 - 4 * a * c
if delta < 0:
    print("no solution")
else:
    if delta == 0:
        x = (-b) / (2 * a)
        if x == 0:
            x = 0.0
        print(f"x1=x2={x:.5f}")
    else:
        r1 = (-b + math.sqrt(delta)) / (2 * a)
        r2 = (-b - math.sqrt(delta)) / (2 * a)
        if r1 > r2:
            x1 = r1
            x2 = r2
        else:
            x1 = r2
            x2 = r1
        if x1 == 0:
            x1 = 0.0
        if x2 == 0:
            x2 = 0.0
        print(f"x1={x1:.5f};x2={x2:.5f}")`,
      note: `已把两份程序按输入实测 10 组：三组样例、\`-1 3 2\`、\`-1 0 4\`、\`1 0 0\`、\`0.5 1 0.5\`、\`1 2 0\`、\`-1 -2 0\`、\`2 0 -8\`，输出全部与期望一致。`
    }
  }
];
