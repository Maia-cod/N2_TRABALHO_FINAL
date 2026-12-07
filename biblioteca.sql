-- Banco do sistema de biblioteca.
-- Rode este arquivo no HeidiSQL (ou mysql -u root < biblioteca.sql).
-- O Hibernate tambem consegue criar/atualizar o esquema sozinho
-- (hibernate.hbm2ddl.auto=update em src/META-INF/persistence.xml).

CREATE DATABASE IF NOT EXISTS biblioteca;
USE biblioteca;

-- Pessoa usa SINGLE_TABLE: alunos e professores ficam na mesma tabela.
-- A coluna "tipo" e o discriminador escrito pelo Hibernate.
CREATE TABLE IF NOT EXISTS pessoa (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(20) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    documento VARCHAR(50) NOT NULL UNIQUE,
    logradouro VARCHAR(150) NULL,
    numero VARCHAR(20) NULL,
    cidade VARCHAR(100) NULL,
    cep VARCHAR(20) NULL,
    curso VARCHAR(100) NULL,
    ano_entrada INT NULL,
    departamento VARCHAR(100) NULL
);

CREATE TABLE IF NOT EXISTS livro (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL UNIQUE,
    autor VARCHAR(100) NULL,
    ano INT NOT NULL,
    exemplares INT NOT NULL,
    exemplares_disponiveis INT NOT NULL
);

CREATE TABLE IF NOT EXISTS categoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
);

-- Tabela intermediaria do @ManyToMany Livro <-> Categoria.
CREATE TABLE IF NOT EXISTS livro_categoria (
    livro_id BIGINT NOT NULL,
    categoria_id BIGINT NOT NULL,
    PRIMARY KEY (livro_id, categoria_id),
    FOREIGN KEY (livro_id) REFERENCES livro(id),
    FOREIGN KEY (categoria_id) REFERENCES categoria(id)
);

CREATE TABLE IF NOT EXISTS emprestimo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pessoa_id BIGINT NOT NULL,
    livro_id BIGINT NOT NULL,
    data_emprestimo DATE NOT NULL,
    data_prevista DATE NOT NULL,
    data_devolucao DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
    FOREIGN KEY (pessoa_id) REFERENCES pessoa(id),
    FOREIGN KEY (livro_id) REFERENCES livro(id)
);

-- Dados de teste
INSERT INTO pessoa (tipo, nome, documento, cidade) VALUES
('ALUNO', 'Maria Silva', 'RA123', 'Curitiba'),
('ALUNO', 'Joao Souza', 'RA456', 'Curitiba');

INSERT INTO pessoa (tipo, nome, documento, departamento) VALUES
('PROFESSOR', 'Carlos Pereira', 'MAT789', 'Exatas');

INSERT INTO categoria (nome) VALUES ('Tecnologia'), ('Engenharia');

INSERT INTO livro (titulo, autor, ano, exemplares, exemplares_disponiveis) VALUES
('Clean Code', 'Robert C. Martin', 2008, 3, 3),
('Refatoracao', 'Martin Fowler', 2019, 2, 2);

INSERT INTO livro_categoria (livro_id, categoria_id) VALUES (1, 1), (2, 1), (2, 2);
