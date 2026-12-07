package service;

import BD.CategoriaDAO;
import BD.JPAUtil;
import BD.LivroDAO;
import Model.Categoria;
import Model.Livro;
import exception.BibliotecaException;
import exception.LivroNaoEncontradoException;
import exception.RegistroDuplicadoException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityTransaction;
import java.util.List;

/**
 * Regras dos livros. Valida o titulo repetido, resolve a categoria e manda o
 * DAO gravar via Hibernate.
 */
public class LivroService {

    private final LivroDAO livroDAO = new LivroDAO();
    private final CategoriaDAO categoriaDAO = new CategoriaDAO();

    public void cadastrar(Livro livro) throws BibliotecaException {
        cadastrar(livro, null);
    }

    /**
     * @param nomeCategoria nome opcional; quando informado, cria ou reaproveita
     *                      a Categoria e registra o N:M na tabela livro_categoria.
     */
    public void cadastrar(Livro livro, String nomeCategoria) throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        EntityTransaction tx = em.getTransaction();
        try {
            tx.begin();
            if (livroDAO.buscarPorTitulo(em, livro.getTitulo()) != null) {
                throw new RegistroDuplicadoException(
                        "Ja existe um livro cadastrado com o titulo \""
                                + livro.getTitulo() + "\".");
            }
            if (nomeCategoria != null && !nomeCategoria.isBlank()) {
                Categoria categoria = categoriaDAO.buscarPorNome(em, nomeCategoria);
                if (categoria == null) {
                    categoria = new Categoria(nomeCategoria);
                    categoriaDAO.inserir(em, categoria);
                }
                livro.adicionarCategoria(categoria);
            }
            // cascade PERSIST/MERGE em Livro.categorias grava o vinculo N:M.
            livroDAO.inserir(em, livro);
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

    public List<Livro> listarTodos() throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            return livroDAO.listarTodos(em);
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }

    public Livro buscarPorTitulo(String titulo)
            throws LivroNaoEncontradoException, BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            Livro livro = livroDAO.buscarPorTitulo(em, titulo);
            if (livro == null) {
                throw new LivroNaoEncontradoException(titulo);
            }
            return livro;
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }
}
