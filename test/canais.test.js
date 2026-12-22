import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { carregarCanais, escolherCanais, normalizar } from '../src/canais.js';

const CANAL_PADRAO = 'canal-padrao';

const MAPA = {
    'Café Aurora': {
        channelId: 'canal-cafe',
        keywords: ['Café'],
    },
    'Loja Combo': {
        channelId: 'canal-loja',
        keywords: ['Loja', 'Loja Combo'],
    },
    'Escola Norte': {
        channelId: 'canal-escola',
        keywords: ['Escola'],
    },
};

test('normalizar tira maiúsculas e acentos', function () {
    const texto = normalizar('Reunião CAFÉ');

    assert.equal(texto, 'reuniao cafe');
});

test('escolherCanais encontra o cliente ignorando acento e maiúscula', function () {
    const canais = escolherCanais('Semanal CAFE aurora', MAPA, CANAL_PADRAO);

    assert.deepEqual(canais, ['canal-cafe']);
});

test('escolherCanais envia reunião conjunta para todos os clientes citados', function () {
    const canais = escolherCanais('Alinhamento Escola + Loja', MAPA, CANAL_PADRAO);

    assert.deepEqual(canais, ['canal-loja', 'canal-escola']);
});

test('escolherCanais não repete o canal quando várias palavras-chave combinam', function () {
    const canais = escolherCanais('Loja Combo semanal', MAPA, CANAL_PADRAO);

    assert.deepEqual(canais, ['canal-loja']);
});

test('escolherCanais usa o canal padrão quando nenhum cliente combina', function () {
    const canais = escolherCanais('Reunião interna', MAPA, CANAL_PADRAO);

    assert.deepEqual(canais, [CANAL_PADRAO]);
});

test('carregarCanais devolve mapa vazio quando o arquivo não existe', function () {
    const mapa = carregarCanais('/caminho/que/nao/existe.json');

    assert.deepEqual(mapa, {});
});

test('carregarCanais ignora o campo _comment', function () {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'canais-'));
    const arquivo = path.join(pasta, 'canais.json');
    const conteudo = {
        _comment: 'explicação',
        Cliente: { channelId: '1', keywords: ['Cliente'] },
    };
    fs.writeFileSync(arquivo, JSON.stringify(conteudo));

    const mapa = carregarCanais(arquivo);

    assert.deepEqual(Object.keys(mapa), ['Cliente']);
});

test('carregarCanais avisa quando o JSON é inválido', function () {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'canais-'));
    const arquivo = path.join(pasta, 'canais.json');
    fs.writeFileSync(arquivo, '{ isto não é json');

    assert.throws(function () {
        carregarCanais(arquivo);
    }, /não é um JSON válido/);
});
