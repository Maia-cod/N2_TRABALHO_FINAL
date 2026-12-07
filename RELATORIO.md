# Sistema de Gestão de Biblioteca

**Disciplina:** Programação Orientada a Objetos — N1  **Aluno:** Isabella

Este é um sistema de biblioteca que roda pelo console. Ele cadastra alunos, professores e livros, e depois acompanha quem pegou cada livro e por quantos dias. Na N2 a camada de dados foi reescrita com **JPA/Hibernate**, mantendo as regras de negócio da N1.

## Requisitos

Antes de começar eu listei o que o sistema precisava fazer:

1. Cadastrar aluno, professor e livro.
2. Listar as pessoas, os livros e os empréstimos.
3. Registrar empréstimo e devolução.
4. Não deixar cadastrar duas vezes o mesmo documento ou o mesmo título.

E as regras de negócio são essas:

- Aluno pode ficar com no máximo **3** livros emprestados. Professor pode com **8**.
- O livro só sai da biblioteca se ainda tiver exemplar.
- O prazo do empréstimo tem que ser de pelo menos 1 dia.
- O nome precisa ter 3 letras no mínimo.

Teve uma coisa que eu me preocupei em fazer: nenhuma dessas regras pode fechar o programa. Quando o sistema recusa uma operação, ele só escreve o motivo na tela e volta para o menu.

## O que o sistema faz

O menu tem nove opções. O sistema começa vazio, então os dados vão sendo cadastrados durante o uso.

- **1 e 2** — cadastro de aluno e de professor (com endereço opcional).
- **3** — cadastro de livro (título, autor, ano, exemplares e categoria opcional).
- **4 e 5** — listagem das pessoas e dos livros.
- **6** — empréstimo: documento da pessoa, título do livro e prazo.
- **7** — devolução: documento e título. Eu peço os dois porque o mesmo livro pode estar emprestado para várias pessoas ao mesmo tempo.
- **8** — listagem dos empréstimos, com a data prevista, a data em que voltou e o status.
- **9** — sair.

## Onde estão os conceitos da POO

| Conceito | Classes | Como aparece no código |
| --- | --- | --- |
| **Herança** | `Aluno` e `Professor` estendem `Pessoa` | Deixei na `Pessoa` o que as duas têm de igual: nome, documento e endereço. Cada uma põe o que é seu — `Aluno` põe curso e ano de entrada, `Professor` põe departamento. |
| **Polimorfismo** | `Aluno`, `Professor` e `EmprestimoService` | As duas subclasses sobrescrevem `getLimiteDeEmprestimos()` (3 e 8), `getTipoDocumento()` ("RA" e "MATRICULA") e `exibirDados()`. O `EmprestimoService` chama os três sem perguntar de que tipo é a pessoa. |
| **Interface** | `Emprestavel`, implementada por `Pessoa` | Ela diz o que é preciso ter para retirar livros. Como quem implementa é a `Pessoa`, o serviço recebe a pessoa pelo contrato, não pela classe concreta. |
| **Abstração** | `Pessoa` | É abstrata, e `getTipoDocumento()` e `getLimiteDeEmprestimos()` ficam sem implementação. Isso obriga cada subclasse a dizer qual é a regra dela. |
| **Encapsulamento** | `Livro`, `Pessoa` e `Emprestimo` | Os atributos são privados. O contador de exemplares do `Livro` só muda dentro de `emprestar()` e `devolver()`, e as coleções de empréstimos só mudam dentro de `adicionarEmprestimo()` / `removerEmprestimo()`. |
| **Exceções** | `BibliotecaException` e 6 subclasses | Toda regra recusada lança uma exceção que herda de `BibliotecaException`, então o `Main` trata todas com um `catch` só. |

O lugar onde o polimorfismo aparece de verdade é o empréstimo. A regra do limite está escrita uma única vez e vale pros dois tipos:

```java
if (emprestimoDAO.contarAtivos(em, pessoa) >= pessoa.getLimiteDeEmprestimos()) {
    throw new LimiteEmprestimosExcedidoException(
            pessoa.getNome(), pessoa.getLimiteDeEmprestimos());
}
```

Não existe nenhum `if` perguntando se a pessoa é aluna ou professora. Quem devolve 3 ou 8 é a subclasse, no momento da chamada.

## Camada de Persistência (JPA/Hibernate) — N2

A antiga camada JDBC (`ConexaoBD` + `PreparedStatement`) foi substituída por `EntityManager`/Hibernate. O arquivo `src/META-INF/persistence.xml` define a unidade de persistência `bibliotecaPU` (MySQL do XAMPP, `hbm2ddl.auto=update`).

| Critério obrigatório | Onde foi atendido |
| --- | --- |
| **@OneToMany / @ManyToOne bidirecional com `mappedBy` no lado "Um"** | `Pessoa.emprestimos` → `@OneToMany(mappedBy = "pessoa")` e `Emprestimo.pessoa` → `@ManyToOne`. Também existe o par `Livro.emprestimos` (`mappedBy = "livro"`) / `Emprestimo.livro`. Os métodos `adicionarEmprestimo()` dos dois lados mantêm a relação sincronizada. |
| **@ManyToMany com @JoinTable** | `Livro.categorias` usa `@JoinTable(name = "livro_categoria", joinColumns = livro_id, inverseJoinColumns = categoria_id)`. O lado inverso fica em `Categoria.livros` com `mappedBy = "categorias"`. Não existe classe para a tabela intermediária. |
| **Objetos de Valor (@Embedded / @Embeddable)** | `Endereco` é `@Embeddable` (logradouro, número, cidade, CEP, com `equals`/`hashCode` por valor) e é usado como `@Embedded private Endereco endereco` em `Pessoa`. As colunas ficam na própria tabela `pessoa`. |
| **Enum persistido com @Enumerated(EnumType.STRING)** | `Emprestimo.status`, do tipo `StatusEmprestimo` (ATIVO, DEVOLVIDO, ATRASADO), mapeado com `@Enumerated(EnumType.STRING)` na coluna `status`. |
| **Cascata (CascadeType.ALL ou PERSIST)** | `Pessoa.emprestimos` usa `cascade = CascadeType.ALL` e `PessoaService.cadastrar()` chama `em.persist(pessoa)`. `Livro.categorias` usa `cascade = {PERSIST, MERGE}` e `LivroService.cadastrar()` persiste o livro junto com a categoria. |

Decisões de mapeamento:

- `Pessoa` é uma entidade abstrata com `@Inheritance(SINGLE_TABLE)` e `@DiscriminatorColumn(name = "tipo")`. Assim a coluna `tipo` que já existia no banco continua sendo usada, agora escrita pelo Hibernate (`ALUNO` / `PROFESSOR`).
- `Emprestimo.registrarDevolucao()` atualiza a data **e** o status para `DEVOLVIDO`, então as consultas de "empréstimos em aberto" filtram por `status = ATIVO`.
- Cada método de service abre um `EntityManager`, usa uma `EntityTransaction`, faz rollback em caso de erro e fecha o gerenciador no `finally`.
- O `id` continua sendo gerado pelo banco (`GenerationType.IDENTITY`).

## Como executar

### Via Maven (recomendado)

```powershell
mvn compile
mvn exec:java
```

O Maven baixa as dependências (Hibernate 7.2.12.Final, Jakarta Persistence 3.2 e MySQL Connector 9.3.0) e já copia `persistence.xml` para `target/classes/META-INF`.

### Via linha de comando (sem Maven)

As dependências já estão na pasta `lib`, então o `javac` tradicional continua funcionando:

```powershell
# 1. Compilar
javac -encoding UTF-8 -cp "lib/*" src\BD\*.java src\Model\*.java src\service\*.java src\exception\*.java src\interfaces\*.java src\Main.java -d bin

# 2. Copiar a configuracao do Hibernate
New-Item -ItemType Directory -Force -Path bin\META-INF
Copy-Item src\META-INF\persistence.xml bin\META-INF\persistence.xml -Force

# 3. Executar
java -cp "bin;lib/*" Main
```

### Via VS Code

Abra o projeto no VS Code. O `.vscode/settings.json` já aponta:

- `java.project.sourcePaths`: ["src"]
- `java.project.outputPath`: "bin"
- `java.project.referencedLibraries`: ["lib/**/*.jar"]

Basta salvar os arquivos `.java` que o VS Code compila automaticamente. Lembre de copiar `persistence.xml` para `bin/META-INF` como no passo 2 acima, ou rode `mvn compile` e use o Maven.

Antes de rodar, ligue o MySQL do XAMPP e execute `biblioteca.sql` (ou deixe o `hbm2ddl.auto=update` criar as tabelas). A senha usada em `persistence.xml` é a mesma do antigo `ConexaoBD`.

---

## Manutenção do projeto

Foram removidos arquivos desnecessários durante a limpeza:

- `compile.bat` e `rodar.bat` - Scripts substituídos por comandos diretos ou VS Code
- `opencode.json` - Configuração do assistente IA (independente do projeto Java)
- Pasta `temp/` - Arquivos `.class` duplicados e obsoletos

Na N2, `ConexaoBD.java` foi substituído por `BD/JPAUtil.java` e surgiram `Endereco`, `Categoria`, `StatusEmprestimo`, `CategoriaDAO` e o `persistence.xml`.
