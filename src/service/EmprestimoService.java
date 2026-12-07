package service;

import BD.EmprestimoDAO;
import BD.JPAUtil;
import BD.PessoaDAO;
import Model.Emprestimo;
import Model.Livro;
import Model.Pessoa;
import exception.BibliotecaException;
import exception.EmprestimoNaoEncontradoException;
import exception.LimiteEmprestimosExcedidoException;
import exception.LivroNaoEncontradoException;
import exception.PessoaNaoEncontradaException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityTransaction;
import java.time.LocalDate;
import java.util.List;

/**
 * Regras do emprestimo. O mesmo metodo serve para Aluno e Professor, sem
 * perguntar o tipo (polimorfismo preservado da N1).
 */
public class EmprestimoService {

    private final EmprestimoDAO emprestimoDAO = new EmprestimoDAO();
    private final PessoaDAO pessoaDAO = new PessoaDAO();

    /**
     * Emprestar mexe em pessoa, livro e emprestimo. Como tudo e um unico
     * EntityManager, uma transacao JPA cobre o agregado inteiro.
     */
    public void realizarEmprestimo(String documento, String tituloLivro, int dias)
            throws BibliotecaException {

        EntityManager em = JPAUtil.getEntityManager();
        EntityTransaction tx = em.getTransaction();
        try {
            tx.begin();

            Pessoa pessoa = pessoaDAO.buscarPorDocumento(em, documento);
            if (pessoa == null) {
                throw new PessoaNaoEncontradaException(documento);
            }
            Livro livro = em.createQuery(
                            "SELECT l FROM Livro l WHERE l.titulo = :titulo", Livro.class)
                    .setParameter("titulo", tituloLivro.trim())
                    .getResultStream()
                    .findFirst()
                    .orElseThrow(() -> new LivroNaoEncontradoException(tituloLivro));

            if (emprestimoDAO.contarAtivos(em, pessoa) >= pessoa.getLimiteDeEmprestimos()) {
                throw new LimiteEmprestimosExcedidoException(
                        pessoa.getNome(), pessoa.getLimiteDeEmprestimos());
            }

            Emprestimo emprestimo = new Emprestimo(pessoa, livro, dias);
            livro.emprestar();

            // Sincroniza os dois lados dos 1:N bidirecionais.
            pessoa.adicionarEmprestimo(emprestimo);
            livro.adicionarEmprestimo(emprestimo);

            emprestimoDAO.inserir(em, emprestimo);
            tx.commit();
        } catch (Exception e) {
            if (tx.isActive()) {
                tx.rollback();
            }
            if (e instanceof BibliotecaException) {
                throw (BibliotecaException) e;
            }
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }

    /** O contador vem do status ATIVO no banco, unica fonte da verdade. */
    public int contarEmprestimosAtivos(Pessoa pessoa) throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            return emprestimoDAO.contarAtivos(em, pessoa);
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }

    /** Devolver tambem mexe em duas entidades, entao roda em transacao. */
    public Emprestimo devolverLivro(String documento, String tituloLivro)
            throws BibliotecaException {

        EntityManager em = JPAUtil.getEntityManager();
        EntityTransaction tx = em.getTransaction();
        try {
            tx.begin();

            Pessoa pessoa = pessoaDAO.buscarPorDocumento(em, documento);
            if (pessoa == null) {
                throw new PessoaNaoEncontradaException(documento);
            }
            Livro livro = em.createQuery(
                            "SELECT l FROM Livro l WHERE l.titulo = :titulo", Livro.class)
                    .setParameter("titulo", tituloLivro.trim())
                    .getResultStream()
                    .findFirst()
                    .orElseThrow(() -> new LivroNaoEncontradoException(tituloLivro));

            Emprestimo emprestimo = emprestimoDAO.buscarAtivo(em, pessoa, livro);
            if (emprestimo == null) {
                throw new EmprestimoNaoEncontradoException(documento, tituloLivro);
            }

            // Atualiza dataDevolucao, status Enum e a contagem do livro.
            emprestimo.registrarDevolucao(LocalDate.now());
            emprestimoDAO.registrarDevolucao(em, emprestimo);

            tx.commit();
            return emprestimo;
        } catch (Exception e) {
            if (tx.isActive()) {
                tx.rollback();
            }
            if (e instanceof BibliotecaException) {
                throw (BibliotecaException) e;
            }
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }

    public List<Emprestimo> listarTodos() throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            return emprestimoDAO.listarTodos(em);
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }
}
