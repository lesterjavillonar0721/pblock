/*
1. Classes (Block, Blockchain)
2. Functions
3. Constants
4. HTML Elements
*/

class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    calculateHash() {
        return CryptoJS.SHA256(
            this.index + this.previousHash + this.timestamp + this.data + this.nonce
        ).toString();
    }
}

class Blockchain {

    constructor() {
        this.chain = [this.createGenesisBlock()];
    }

    // Creates the first block of the blockchain
    createGenesisBlock() {
        return new Block(
            0,
            new Date().toLocaleString(),
            'Genesis Block',
            '0'
        );
    }

    // Gets the latest block in the blockchain
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    //Adds a new block to the blockchain
    addBlock(data) {
        const newBlock = new Block(
            this.chain.length,
            new Date().toLocaleString(),
            data,
            this.getLatestBlock().hash
        );

        this.chain.push(newBlock);
    }

    // Checks if the blockchain is valid
    isValidChain() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            // Checks if the current block hash is correct
            if (currentBlock.hash !== currentBlock.calculateHash())
                return false;

            // Checks if the block is connected to the previous block
            if (currentBlock.previousHash !== previousBlock.hash)
                return false;
        }

        return true;
    }
}


// Creates a new Blockchain object
const blockchain = new Blockchain();

const chainEl = document.getElementById('chain');

const statusEl = document.getElementById('status');

const addBlockBtn = document.getElementById('addBlockBtn');

const validateBtn = document.getElementById('validateBtn');

const blockDataInput = document.getElementById('blockData');

// Displays all blocks in the blockchain
function renderChain() {

    // Clears the current blockchain display
    chainEl.innerHTML = '';

    // Loops through every block in the blockchain
    blockchain.chain.forEach((block, index) => {

        // Checks if the current block is valid
        const blockIsValid = index === 0 ||
            (
                block.hash === block.calculateHash() &&
                block.previousHash === blockchain.chain[index - 1].hash
            );

        // Creates a new HTML div for the block
        const blockDiv = document.createElement('div');

        // Adds valid or invalid class to the block
        blockDiv.className = `block ${blockIsValid ? 'valid' : 'invalid'}`;

        // Displays the block information
        blockDiv.innerHTML = `
            <div class="block-header">
                <h3>Block #${block.index}</h3>

                <span class="badge ${blockIsValid ? 'valid' : 'invalid'}">
                    ${blockIsValid ? 'Valid' : 'Invalid'}
                </span>
            </div>

            <div class="field">
                <span class="label">Timestamp</span>
                <div class="value">${block.timestamp}</div>
            </div>

            <div class="field">
                <span class="label">Data</span>
                <div 
                    class="value" 
                    contenteditable="true" 
                    data-index="${index}" 
                    data-field="data"
                >
                    ${block.data}
                </div>
            </div>

            <div class="field">
                <span class="label">Previous Hash</span>
                <div class="value">${block.previousHash}</div>
            </div>

            <div class="field">
                <span class="label">Hash</span>
                <div class="value">${block.hash}</div>
            </div>
        `;

        // Adds the block to the blockchain container
        chainEl.appendChild(blockDiv);
    });

    // Allows the block data to be edited directly
    document.querySelectorAll('[contenteditable="true"]').forEach(el => {

        // Detects changes when the user edits the block data
        el.addEventListener('input', (e) => {

            // Gets the index of the edited block
            const idx = Number(e.target.dataset.index);

            // Updates the block data
            blockchain.chain[idx].data = e.target.innerText.trim();

            // Recalculates the hash after changing the data
            blockchain.chain[idx].hash =
                blockchain.chain[idx].calculateHash();

            // Updates the following blocks
            for (let i = idx + 1; i < blockchain.chain.length; i++) {

                // Updates the previous hash
                blockchain.chain[i].previousHash =
                    blockchain.chain[i - 1].hash;

                // Recalculates the hash
                blockchain.chain[i].hash =
                    blockchain.chain[i].calculateHash();
            }

            updateStatus();

            renderChain();
        });
    });
}

//Updates the blockchain status
function updateStatus() {

    // Checks if the blockchain is valid
    const valid = blockchain.isValidChain();

    // Displays the current blockchain status
    statusEl.textContent = valid ?
        'Chain is valid' :
        'Chain is invalid';

    // Changes the status style depending on validity
    statusEl.className = `status ${valid ? 'valid' : 'invalid'}`;
}

// Adds a new block when the button is clicked
addBlockBtn.addEventListener('click', () => {

    // Gets the entered data
    const data = blockDataInput.value.trim() || 'Empty Data';

    // Adds the new block to the blockchain
    blockchain.addBlock(data);

    // Clears the input field
    blockDataInput.value = '';

    // Refreshes the blockchain display
    renderChain();

    // Updates the blockchain status
    updateStatus();
});
// Validates the blockchain when the button is clicked
validateBtn.addEventListener('click', updateStatus);

//Adds a block when Enter is pressed
blockDataInput.addEventListener('keydown', (e) => {

    // Checks if the pressed key is Enter
    if (e.key === 'Enter') {
        addBlockBtn.click();
    }
});
// Displays the blockchain when the page loads
renderChain();

// Checks the initial blockchain status
updateStatus();