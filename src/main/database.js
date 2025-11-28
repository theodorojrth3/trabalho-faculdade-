const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

class Database {
  constructor() {
    this.db = null;
  }

  async initialize() {
    // Em desenvolvimento, usa o diretório local
    // Em produção, usa o userData do Electron (persiste entre atualizações)
    const isDev = process.env.NODE_ENV === 'development';
    const dbDir = isDev
      ? path.join(__dirname, '../../database')
      : path.join(app.getPath('userData'), 'database');
    
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, 'loja.db');
    
    console.log(`Banco de dados localizado em: ${dbPath}`);
    
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, async (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Conexão com banco de dados estabelecida');
          await this.createTables();
          resolve();
        }
      });
    });
  }

  async createTables() {
    const tables = [
      `CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        codigo_referencia TEXT UNIQUE NOT NULL,
        nome TEXT NOT NULL,
        cor TEXT NOT NULL,
        tamanho TEXT NOT NULL,
        preco_compra REAL NOT NULL,
        preco_venda REAL NOT NULL,
        quantidade_estoque INTEGER DEFAULT 0,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS vendas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data_venda DATETIME DEFAULT CURRENT_TIMESTAMP,
        valor_total REAL NOT NULL,
        custo_total REAL NOT NULL,
        lucro REAL NOT NULL
      )`,

      `CREATE TABLE IF NOT EXISTS itens_venda (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venda_id INTEGER NOT NULL,
        produto_id INTEGER NOT NULL,
        quantidade INTEGER NOT NULL,
        preco_unitario_venda REAL NOT NULL,
        preco_unitario_compra REAL NOT NULL,
        subtotal_venda REAL NOT NULL,
        subtotal_compra REAL NOT NULL,
        FOREIGN KEY (venda_id) REFERENCES vendas(id),
        FOREIGN KEY (produto_id) REFERENCES produtos(id)
      )`
    ];

    for (const sql of tables) {
      await this.run(sql);
    }
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async transaction(queries) {
    await this.run('BEGIN TRANSACTION');
    try {
      const results = [];
      for (const { sql, params } of queries) {
        const result = await this.run(sql, params);
        results.push(result);
      }
      await this.run('COMMIT');
      return results;
    } catch (error) {
      await this.run('ROLLBACK');
      throw error;
    }
  }
}

module.exports = new Database();