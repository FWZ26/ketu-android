# 参与课途 · Contributing

[项目首页](README.md) · [开发指南](docs/development.md) · [提交反馈](https://github.com/xyyfwz/ketu-android/issues/new/choose)

## 反馈问题

请写明课途版本、Android 版本、复现步骤、预期结果和实际结果。遇到多单串单时，请用虚构的地址、订单编号和报价重现原始换行与字段顺序，注明哪一行应当属于下一单。地图问题请说明是否为手填数据、是否已设置出发点，以及出现问题的操作。

请勿上传真实聊天记录、学生姓名、门牌号、联系方式、备份、高德 Key 或签名文件。截图先检查并遮住私人信息。

## 修改代码或文档

1. 保持每次修改聚焦于一个问题。修复解析错误时，在 [tests](tests/) 添加可重现的虚构样例。
2. 按[开发指南](docs/development.md)运行相关测试。界面修改请检查小屏和深色模式，并说明是否经过安卓真机验证。
3. 变更会影响使用方式时，同步更新中英文指南、[简中首页](README.md)、[繁體中文](docs/README.zh-TW.md)、[English](docs/README.en.md)、[日本語](docs/README.ja.md)和[更新日志](CHANGELOG.md)中的相关内容。

## 记录优化

每个版本在[更新日志](CHANGELOG.md)中写清用户遇到的问题、做了什么调整、如何验证和仍有哪些限制。写明哪些结论来自模拟测试，哪些经过真机验证。下载页或文档的改进单独归类，避免用户误以为需要重新安装。同步首页摘要、手机下载页和对应版本的发布说明。

## Reporting and proposing changes

Include the app and Android versions, reproduction steps, expected behavior and actual results. For import bugs, provide a fictional example that preserves line breaks and field order. Mark the intended boundaries between offers.

Remove all real addresses, identifiers, student details, contact information and credentials. Never attach chat exports, backups or signing material. Run the [relevant tests](docs/development.md) and state which checks used a real phone. Keep documentation and translations aligned with changes to the user experience.
