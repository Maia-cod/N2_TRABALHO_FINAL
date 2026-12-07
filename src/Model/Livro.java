package Model;

import exception.LivroIndisponivelException;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Entidade forte do acervo. Quem conta os exemplares e a propria classe, por
 * dentro de emprestar() e devolver().
 */
@Entity
@Table(name = "livro")
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "titulo", nullable = false, unique = true, length = 200)
    private String titulo;

    @Column(name = "autor", length = 100)
    private String autor;

    @Column(name = "ano")
    private int ano;

    @Column(name = "exemplares")
    private int exemplares;

    @Column(name = "exemplares_disponiveis")
    private int exemplaresDisponiveis;

    /**
     * Relacionamento N:M com Categoria usando @JoinTable para gerenciar a
     * tabela intermediaria, sem criar uma classe para ela.
     */
    @ManyToMany(fetch = FetchType.EAGER, cascade = {CascadeType.PERSIST, CascadeType.MERGE})
    @JoinTable(
            name = "livro_categoria",
            joinColumns = @JoinColumn(name = "livro_id"),
            inverseJoinColumns = @JoinColumn(name = "categoria_id")
    )
    private Set<Categoria> categorias = new HashSet<>();

    /** Segundo relacionamento 1:N bidirecional (lado inverso, com mappedBy). */
    @OneToMany(mappedBy = "livro", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Emprestimo> emprestimos = new ArrayList<>();

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Livro() {
    }

    public Livro(String titulo, String autor, int ano, int exemplares) {
        if (titulo == null || titulo.trim().length() < 2) {
            throw new IllegalArgumentException("O titulo deve ter pelo menos 2 caracteres.");
        }
        if (exemplares < 1) {
            throw new IllegalArgumentException("O livro deve ter pelo menos 1 exemplar.");
        }
        this.titulo = titulo.trim();
        this.autor = autor == null ? "Desconhecido" : autor.trim();
        this.ano = ano;
        this.exemplares = exemplares;
        this.exemplaresDisponiveis = exemplares;
    }

    public void emprestar() throws LivroIndisponivelException {
        if (exemplaresDisponiveis == 0) {
            throw new LivroIndisponivelException(titulo);
        }
        exemplaresDisponiveis--;
    }

    public void devolver() {
        if (exemplaresDisponiveis < exemplares) {
            exemplaresDisponiveis++;
        }
    }

    public boolean isDisponivel() {
        return exemplaresDisponiveis > 0;
    }

    public Long getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getAutor() {
        return autor;
    }

    public int getAno() {
        return ano;
    }

    public int getExemplares() {
        return exemplares;
    }

    public int getExemplaresDisponiveis() {
        return exemplaresDisponiveis;
    }

    public Set<Categoria> getCategorias() {
        return Collections.unmodifiableSet(categorias);
    }

    /** Mantem os dois lados do N:M sincronizados. */
    public void adicionarCategoria(Categoria categoria) {
        categorias.add(categoria);
        categoria.adicionarLivro(this);
    }

    public List<Emprestimo> getEmprestimos() {
        return Collections.unmodifiableList(emprestimos);
    }

    /** Mantem os dois lados do 1:N sincronizados. */
    public void adicionarEmprestimo(Emprestimo emprestimo) {
        emprestimos.add(emprestimo);
        emprestimo.setLivro(this);
    }

    public void removerEmprestimo(Emprestimo emprestimo) {
        emprestimos.remove(emprestimo);
        emprestimo.setLivro(null);
    }

    @Override
    public String toString() {
        String nomes = categorias.stream()
                .map(Categoria::getNome)
                .sorted()
                .collect(Collectors.joining(", "));
        return String.format("#%s | \"%s\" | %s (%d) | exemplares: %d/%d | %s | categorias: %s",
                id == null ? "-" : id, titulo, autor, ano,
                exemplaresDisponiveis, exemplares,
                isDisponivel() ? "disponivel" : "indisponivel",
                nomes.isEmpty() ? "-" : nomes);
    }
}
