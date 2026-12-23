旅の栞 2027 —— 日田 · 京都 · 福冈

放到任何静态网站空间都能用，例如 GitHub Pages：
1. 在 GitHub 新建一个 public repo（例如 hita-2027）。
2. 把这个资料夹里的网站文件全部上传到 repo 根目录：
   index.html、sw.js、manifest.json、3 个图示 png，以及 css、js 两个资料夹（连资料夹一起拖进上传页面）。
   之后只改了某几个文件，就只上传那几个；改了 css/js 文件的名字或新增文件时，sw.js 也要一起更新。
   不要上传 tests 资料夹（那是本机测试用的，里面的 node_modules 有 19 MB；网页上传不会理会 .gitignore）。
3. Settings → Pages → Source 选 main branch / root，保存。
4. 一两分钟后网址会是 https://你的帐号.github.io/hita-2027/
5. 把网址发给大家，用 Safari 打开，再按 分享 → 加入主画面。

注意隐私：上传的照片、评价、分账金额和名字都会存进这个公开的 repo，任何知道网址的人都看得到。不想公开的照片请不要上传。
在网站上删除照片后，旧照片仍会留在 GitHub 的历史记录里。
名字、简繁选择和金钥只存在自己的手机里；iPhone 如果清除 Safari 网站资料，这些要重新设定，但已经上传的照片不会消失。

—— 让 Jason 上传照片、所有人都看得到（只有设定了金钥的手机能上传） ——
照片、评价、分账都存在这个 repo 的 data 分支（网站程式在 main 分支），网站会自动读取。
如果是全新的 repo，要先建立 data 分支：repo 页面左上角的分支选单 → 输入 data → Create branch。
不要删除 data 分支，所有照片和账目都在里面。
1. GitHub 右上角头像 → Settings → 最下面 Developer settings → Personal access tokens → Fine-grained tokens → Generate new token。
2. Token name 随便填（例如 hita-photos），Expiration 选旅行结束之后的日期。
3. Repository access 选 Only select repositories，选 hita-2027。
4. Permissions → Repository permissions → Contents 选 Read and write。
5. 按 Generate token，复制 github_pat_ 开头的那串字（只会显示一次）。
6. 在 iPhone 用 Safari 打开网站，拉到最下面「照片管理」，贴上后按保存。
之后每个地点会出现「上传打卡照片」和「加目的地照」。
评价、记账、标记已付也需要金钥，所以要把金钥给一起旅行、需要用到这些功能的人（私下传，每个人在自己手机的「照片管理」贴上）。
金钥等于这个 repo 的写入钥匙，不要贴到群组或公开的地方；旅行结束后可以到 GitHub 把它删除。

—— 装饰图片（可选）——
在 repo 的 data 分支里的 deco 资料夹，放进下面这些名字的图片（png / webp / jpg 都可以），网站会自动显示；没有放的就不显示：
  deco/breach.png      放进墙上破洞里（建议直式、主体在中间）
  deco/wall-left.png   站在城墙左边（建议去背 png）
  deco/wall-right.png  站在城墙右边（建议去背 png）
  deco/footer.png      页面最下面
上传方法：repo 页面左上角先切换到 data 分支，再按 Add file → Upload files，把图片拖进去之前，先在上方路径输入 deco/ 。
注意：网站是公开的，请只放你有权使用的图片。

—— 简体 / 繁体 ——
页面右上角和「入团登记」里都可以切换。选择会存在这台手机。
以后改了页面文字，繁体对照表需要重新产生（请交给 Claude 处理）。
