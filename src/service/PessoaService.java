package service;

import BD.JPAUtil;
import BD.PessoaDAO;
import Model.Pessoa;
import exception.BibliotecaException;
import exception.PessoaNaoEncontradaException;
import exception.RegistroDuplicadoException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityTransaction;
import java.util.List;

/** Regras das pessoas. Valida o duplicado e manda o DAO gravar via Hibernate. */
public class PessoaService {

    private final PessoaDAO pessoaDAO = new PessoaDAO();

    public void cadastrar(Pessoa pessoa) throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        EntityTransaction tx = em.getTransaction();
        try {
            tx.begin();
            if (pessoaDAO.buscarPorDocumento(em, pessoa.getDocumento()) != null) {
                throw new RegistroDuplicadoException(
                        "Ja existe uma pessoa cadastrada com o documento "
                                + pessoa.getDocumento() + ".");
            }
            // cascade = ALL em Pessoa.emprestimos salva o agregado se houver filhos.
            pessoaDAO.inserir(em, pessoa);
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

    public List<Pessoa> listarTodos() throws BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            return pessoaDAO.listarTodos(em);
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }

    public Pessoa buscarPorDocumento(String documento)
            throws PessoaNaoEncontradaException, BibliotecaException {
        EntityManager em = JPAUtil.getEntityManager();
        try {
            Pessoa pessoa = pessoaDAO.buscarPorDocumento(em, documento);
            if (pessoa == null) {
                throw new PessoaNaoEncontradaException(documento);
            }
            return pessoa;
        } catch (RuntimeException e) {
            throw new BibliotecaException("Erro ao acessar o banco: " + e.getMessage(), e);
        } finally {
            em.close();
        }
    }
}
