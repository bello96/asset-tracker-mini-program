const fs = require("fs");
const path = require("path");

const assetsDir = path.join(__dirname, "../assets");

// 简单的 64x64 PNG Base64 字符串 (占位符)
// 灰色方块
const grayIcon = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAARklEQVRo3u3PQREAAAgDML5/06uYSwdqgS2Z927P6/f7/X6/3+/3+/1+v9/v9/v9/v8P828A8dOj+O0AAAAASUVORK5CYII=",
  "base64"
);
// 蓝色方块 (这里暂时用灰色代替，因为手头没有蓝色的 Base64，用户后续需替换)
const blueIcon = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAARklEQVRo3u3PQREAAAgDML5/06uYSwdqgS2Z927P6/f7/X6/3+/3+/1+v9/v9/v9/v8P828A8dOj+O0AAAAASUVORK5CYII=",
  "base64"
);

if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// 写入文件
fs.writeFileSync(path.join(assetsDir, "dashboard.png"), grayIcon);
fs.writeFileSync(path.join(assetsDir, "dashboard-active.png"), blueIcon);
fs.writeFileSync(path.join(assetsDir, "list.png"), grayIcon);
fs.writeFileSync(path.join(assetsDir, "list-active.png"), blueIcon);
fs.writeFileSync(path.join(assetsDir, "empty.png"), grayIcon);

console.log("PNG icons generated successfully.");
