package Model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/**
 * Entidade de dominio que participa do relacionamento N:M com Livro.
 *
 * O lado dono da relacao e Livro (la esta o @JoinTable). Aqui so existe o
 * mapeamento inverso com mappedBy.
 */
@Entity
@Table(name = "categoria")
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "nome", nullable = false, unique = true, length = 100)
    private String nome;

    @ManyToMany(mappedBy = "categorias")
    private Set<Livro> livros = new HashSet<>();

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Categoria() {
    }

    public Categoria(String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da categoria nao pode ser vazio.");
        }
        this.nome = nome.trim();
    }

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public Set<Livro> getLivros() {
        return Collections.unmodifiableSet(livros);
    }

    /** Usado por Livro para manter os dois lados do N:M sincronizados. */
    void adicionarLivro(Livro livro) {
        livros.add(livro);
    }

    @Override
    public String toString() {
        return nome;
    }
}
