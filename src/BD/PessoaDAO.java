package BD;

import Model.Pessoa;
import jakarta.persistence.EntityManager;
import java.util.List;

/**
 * Persistencia de pessoas feita com JPA/Hibernate.
 *
 * O Service continua responsavel por abrir/fechar a transacao; o DAO apenas
 * usa o EntityManager que recebe.
 */
public class PessoaDAO {

    /** cascade = ALL em Pessoa.emprestimos permite salvar o agregado inteiro. */
    public void inserir(EntityManager em, Pessoa pessoa) {
        em.persist(pessoa);
    }

    public List<Pessoa> listarTodos(EntityManager em) {
        return em.createQuery("SELECT p FROM Pessoa p ORDER BY p.nome", Pessoa.class)
                .getResultList();
    }

    /** Devolve a pessoa dona do documento, ou null se nao existir. */
    public Pessoa buscarPorDocumento(EntityManager em, String documento) {
        return em.createQuery("SELECT p FROM Pessoa p WHERE p.documento = :documento", Pessoa.class)
                .setParameter("documento", documento.trim())
                .getResultStream()
                .findFirst()
                .orElse(null);
    }
}
