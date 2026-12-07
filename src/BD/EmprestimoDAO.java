package BD;

import Model.Emprestimo;
import Model.Livro;
import Model.Pessoa;
import Model.StatusEmprestimo;
import jakarta.persistence.EntityManager;
import java.util.List;

/** Persistencia de emprestimos feita com JPA/Hibernate. */
public class EmprestimoDAO {

    public void inserir(EntityManager em, Emprestimo emprestimo) {
        em.persist(emprestimo);
    }

    public List<Emprestimo> listarTodos(EntityManager em) {
        return em.createQuery("SELECT e FROM Emprestimo e ORDER BY e.id", Emprestimo.class)
                .getResultList();
    }

    /** Devolve o emprestimo em aberto dessa pessoa com esse livro, ou null. */
    public Emprestimo buscarAtivo(EntityManager em, Pessoa pessoa, Livro livro) {
        return em.createQuery(
                        "SELECT e FROM Emprestimo e "
                                + "WHERE e.pessoa = :pessoa AND e.livro = :livro "
                                + "AND e.status = :status AND e.dataDevolucao IS NULL", Emprestimo.class)
                .setParameter("pessoa", pessoa)
                .setParameter("livro", livro)
                .setParameter("status", StatusEmprestimo.ATIVO)
                .getResultStream()
                .findFirst()
                .orElse(null);
    }

    /** Quantos emprestimos em aberto a pessoa tem agora. */
    public int contarAtivos(EntityManager em, Pessoa pessoa) {
        Long total = em.createQuery(
                        "SELECT COUNT(e) FROM Emprestimo e "
                                + "WHERE e.pessoa = :pessoa AND e.status = :status "
                                + "AND e.dataDevolucao IS NULL", Long.class)
                .setParameter("pessoa", pessoa)
                .setParameter("status", StatusEmprestimo.ATIVO)
                .getSingleResult();
        return total.intValue();
    }

    /** O objeto ja esta gerenciado; o merge apenas explicita a gravacao. */
    public void registrarDevolucao(EntityManager em, Emprestimo emprestimo) {
        em.merge(emprestimo);
    }
}
