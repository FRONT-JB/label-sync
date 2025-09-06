#!/usr/bin/env node

const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const readline = require("readline");
const chalk = require("chalk");

// Load .env file if it exists
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  envContent.split("\n").forEach((line) => {
    const [key, value] = line.split("=");
    if (key && value) {
      process.env[key.trim()] = value.trim();
    }
  });
}

if (!process.env.GITHUB_TOKEN) {
  console.error(chalk.red("오류: GITHUB_TOKEN 환경변수가 필요합니다"));
  console.error(
    chalk.yellow(".env 파일에 설정하세요: GITHUB_TOKEN=your_token_here")
  );
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function main() {
  try {
    console.log(chalk.blue.bold("🏷️  GitHub 라벨 동기화 도구"));
    console.log(chalk.gray("─".repeat(30)));

    const username = await askQuestion(
      chalk.cyan("GitHub 사용자명을 입력하세요: ")
    );
    if (!username) {
      console.error(chalk.red("사용자명은 필수입니다!"));
      process.exit(1);
    }

    const repository = await askQuestion(
      chalk.cyan("저장소 이름을 입력하세요: ")
    );
    if (!repository) {
      console.error(chalk.red("저장소 이름은 필수입니다!"));
      process.exit(1);
    }

    rl.close();

    const labelsPath = path.join(__dirname, "labels.json");
    if (!fs.existsSync(labelsPath)) {
      console.error(
        chalk.red(
          `오류: labels.json 파일을 찾을 수 없습니다 (경로: ${labelsPath})`
        )
      );
      process.exit(1);
    }

    const command = `yarn github-label-sync --access-token ${process.env.GITHUB_TOKEN} --labels ${labelsPath} ${username}/${repository}`;

    console.log(
      chalk.blue(
        `\n🔄 ${chalk.bold(username)}/${chalk.bold(
          repository
        )} 저장소의 라벨을 동기화하는 중...`
      )
    );
    console.log(chalk.gray(`실행 명령어: ${command}`));

    exec(command, (error) => {
      if (error) {
        console.error(chalk.red("❌ 오류:"), error.message);
        return;
      }
      console.log(chalk.green("✅ 성공!"));
    });
  } catch (error) {
    console.error(chalk.red("❌ 예상치 못한 오류:"), error.message);
    rl.close();
  }
}

main();
