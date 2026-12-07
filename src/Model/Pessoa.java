package Model;

import interfaces.Emprestavel;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Entidade abstrata que serve de base para Aluno e Professor.
 *
 * Usa SINGLE_TABLE para aproveitar a coluna "tipo" que ja existia no banco:
 * o proprio Hibernate escreve ALUNO ou PROFESSOR nessa coluna.
 */
@Entity
@Table(name = "pessoa")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "tipo", discriminatorType = DiscriminatorType.STRING, length = 20)
public abstract class Pessoa implements Emprestavel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "nome", nullable = false, length = 100)
    private String nome;

    @Column(name = "documento", nullable = false, unique = true, length = 50)
    private String documento;

    /** Value Object mapeado na propria tabela pessoa (@Embedded). */
    @Embedded
    private Endereco endereco;

    /**
     * Relacionamento 1:N BIDIRECIONAL.
     * O "Um" (Pessoa) e o lado inverso: usa mappedBy="pessoa".
     * cascade = ALL permite salvar a pessoa e todos os seus emprestimos de uma vez.
     */
    @OneToMany(mappedBy = "pessoa", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Emprestimo> emprestimos = new ArrayList<>();

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Pessoa() {
    }

    protected Pessoa(String nome, String documento, Endereco endereco) {
        if (nome == null || nome.trim().length() < 3) {
            throw new IllegalArgumentException("O nome deve ter pelo menos 3 caracteres.");
        }
        if (documento == null || documento.trim().isEmpty()) {
            throw new IllegalArgumentException("O documento nao pode ser vazio.");
        }
        this.nome = nome.trim();
        this.documento = documento.trim();
        this.endereco = endereco;
    }

    public abstract String getTipoDocumento();

    @Override
    public abstract int getLimiteDeEmprestimos();

    public String getNome() {
        return nome;
    }

    public String getDocumento() {
        return documento;
    }

    public Endereco getEndereco() {
        return endereco;
    }

    public Long getId() {
        return id;
    }

    /** Mantido apenas para compatibilidade com codigo antigo; o ID e gerado pelo banco. */
    public void setId(Long id) {
        this.id = id;
    }

    public List<Emprestimo> getEmprestimos() {
        return Collections.unmodifiableList(emprestimos);
    }

    /** Mantem os dois lados do 1:N sincronizados. */
    public void adicionarEmprestimo(Emprestimo emprestimo) {
        emprestimos.add(emprestimo);
        emprestimo.setPessoa(this);
    }

    public void removerEmprestimo(Emprestimo emprestimo) {
        emprestimos.remove(emprestimo);
        emprestimo.setPessoa(null);
    }

    public String getIdentificacao() {
        return getTipoDocumento() + ": " + documento;
    }

    public String exibirDados() {
        String dados = String.format("%s | %s", nome, getIdentificacao());
        return endereco == null ? dados : dados + " | " + endereco;
    }
}
