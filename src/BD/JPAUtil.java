package BD;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;

/**
 * Substitui a antiga ConexaoBD.
 *
 * A aplicacao agora trabalha com EntityManager (JPA) e o Hibernate como
 * provedor de persistencia. O EntityManagerFactory e caro de criar, por isso
 * fica em uma unica instancia para toda a aplicacao (inicializacao tardia).
 */
public final class JPAUtil {

    private static EntityManagerFactory fabrica;

    private JPAUtil() {
    }

    public static synchronized EntityManagerFactory getEntityManagerFactory() {
        if (fabrica == null) {
            fabrica = Persistence.createEntityManagerFactory("bibliotecaPU");
        }
        return fabrica;
    }

    public static EntityManager getEntityManager() {
        return getEntityManagerFactory().createEntityManager();
    }

    public static void fechar() {
        if (fabrica != null && fabrica.isOpen()) {
            fabrica.close();
        }
    }
}
