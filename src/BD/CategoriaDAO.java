package BD;

import Model.Categoria;
import jakarta.persistence.EntityManager;
import java.util.List;

/** Persistencia das categorias usadas no relacionamento N:M com Livro. */
public class CategoriaDAO {

    public void inserir(EntityManager em, Categoria categoria) {
        em.persist(categoria);
    }

    public List<Categoria> listarTodos(EntityManager em) {
        return em.createQuery("SELECT c FROM Categoria c ORDER BY c.nome", Categoria.class)
                .getResultList();
    }

    public Categoria buscarPorNome(EntityManager em, String nome) {
        return em.createQuery("SELECT c FROM Categoria c WHERE c.nome = :nome", Categoria.class)
                .setParameter("nome", nome.trim())
                .getResultStream()
                .findFirst()
                .orElse(null);
    }
}
