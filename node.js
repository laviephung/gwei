import axios from "axios";

const ETHERSCAN_API_KEY = "RT1Q2V74BJJI3H2P2RSSN5HCUBFQV27ZHX";
const TELE_BOT_TOKEN = "7865685830:AAE6dnpYk4EMeoyA_zvjgmrrlwpzJcPHCKc";
const TELE_CHAT_ID = "1747619090";

const CHECK_INTERVAL = 30_000; // check mỗi 30s
const GAS_ALERT = 15; // gwei
const COOLDOWN = 5 * 60 * 1000; // 5 phút

let lastNotifyTime = 0;

async function getGas() {
  const res = await axios.get("https://api.etherscan.io/v2/api", {
    params: {
      chainid: 1,
      module: "gastracker",
      action: "gasoracle",
      apikey: ETHERSCAN_API_KEY
    }
  });

  return parseFloat(res.data.result.ProposeGasPrice);
}

async function sendTele(msg) {
  await axios.post(
    `https://api.telegram.org/bot${TELE_BOT_TOKEN}/sendMessage`,
    {
      chat_id: TELE_CHAT_ID,
      text: msg
    }
  );
}

setInterval(async () => {
  try {
    const gas = await getGas();
    const now = Date.now();

    if (gas <= GAS_ALERT && now - lastNotifyTime >= COOLDOWN) {
      await sendTele(`⛽ Gas đang thấp: ${gas} Gwei`);
      lastNotifyTime = now;
    }

  } catch (e) {
    console.error("Error:", e.message);
  }
}, CHECK_INTERVAL);

console.log("🤖 Gas bot ping mỗi 5 phút khi gas thấp");
