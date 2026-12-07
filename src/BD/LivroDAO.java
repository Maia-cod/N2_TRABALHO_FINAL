package BD;

import Model.Livro;
import jakarta.persistence.EntityManager;
import java.util.List;

/** Persistencia de livros feita com JPA/Hibernate. */
public class LivroDAO {

    public void inserir(EntityManager em, Livro livro) {
        em.persist(livro);
    }

    public List<Livro> listarTodos(EntityManager em) {
        return em.createQuery("SELECT l FROM Livro l ORDER BY l.titulo", Livro.class)
                .getResultList();
    }

    /** Devolve o livro com esse titulo, ou null se nao existir. */
    public Livro buscarPorTitulo(EntityManager em, String titulo) {
        return em.createQuery("SELECT l FROM Livro l WHERE l.titulo = :titulo", Livro.class)
                .setParameter("titulo", titulo.trim())
                .getResultStream()
                .findFirst()
                .orElse(null);
    }
}
