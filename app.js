let provider;
let signer;
let contract;

const contractAddress = "0xC515495c8600e4A35bafe3984c4EE3194Cec7Fdd";

// 貼上您提供的完整 ABI
const abi = [
    { "inputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }], "name": "approveRequest", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "inputs": [], "name": "contribute", "outputs": [], "stateMutability": "payable", "type": "function" },
    { "inputs": [{ "internalType": "string", "name": "description", "type": "string" }, { "internalType": "uint256", "name": "value", "type": "uint256" }, { "internalType": "address", "name": "recipient", "type": "address" }], "name": "createRequest", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "inputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }], "name": "finalizeRequest", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "inputs": [], "name": "getSummary", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }, { "internalType": "uint256", "name": "", "type": "uint256" }, { "internalType": "uint256", "name": "", "type": "uint256" }, { "internalType": "uint256", "name": "", "type": "uint256" }, { "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
    { "inputs": [], "name": "minimumContribution", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" }
];

async function connectWallet() {
    if (!window.ethereum) return alert("請安裝 MetaMask");
    try {
        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        const address = await signer.getAddress();
        document.getElementById("walletAddress").innerText = "錢包地址：" + address;

        contract = new ethers.Contract(contractAddress, abi, signer);
        console.log("已連接合約");
    } catch (err) {
        console.error(err);
    }
}

async function donate() {
    if (!contract) return alert("請先連接錢包");
    try {
        document.getElementById("donateStatus").innerText = "等待交易確認...";

        // 先從合約讀取最小捐款額度
        const minContribution = await contract.minimumContribution();
        
        // 為了確保成功，我們捐贈比最小值多一點點 (或者直接固定 0.0001 ETH)
        // 注意：如果 minContribution 比 0.0001 ETH 還大，則會失敗
        const tx = await contract.contribute({
            value: minContribution > ethers.parseEther("0.0001") ? minContribution : ethers.parseEther("0.0001")
        });

        await tx.wait();
        document.getElementById("donateStatus").innerText = "✅ 捐款成功！";
        loadTotalAmount();
    } catch (err) {
        console.error(err);
        document.getElementById("donateStatus").innerText = "交易失敗：" + (err.reason || "餘額不足或取消");
    }
}

async function loadTotalAmount() {
    if (!contract) return;
    try {
        // 根據您的 ABI，getSummary 返回多個值
        // index 1 通常是合約當前的餘額 (balance)
        const summary = await contract.getSummary();
        const balanceInWei = summary[1]; 
        const eth = ethers.formatEther(balanceInWei);

        document.getElementById("totalAmount").innerText = `目前募得：${eth} ETH`;
    } catch (err) {
        console.error(err);
        document.getElementById("totalAmount").innerText = "讀取失敗";
    }
}

document.getElementById("connectBtn").addEventListener("click", connectWallet);
document.getElementById("donateBtn").addEventListener("click", donate);
document.getElementById("loadDataBtn").addEventListener("click", loadTotalAmount);