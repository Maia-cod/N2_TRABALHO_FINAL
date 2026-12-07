package Model;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Subclasse de Pessoa. O que e so dele e o departamento e o limite de 8
 * livros. O valor "PROFESSOR" vai para a coluna tipo (SINGLE_TABLE).
 */
@Entity
@DiscriminatorValue("PROFESSOR")
public class Professor extends Pessoa {

    public static final int LIMITE_DE_EMPRESTIMOS = 8;

    @Column(name = "departamento", length = 100)
    private String departamento;

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Professor() {
    }

    public Professor(String nome, String matricula, String departamento, Endereco endereco) {
        super(nome, matricula, endereco);
        this.departamento = departamento;
    }

    @Override
    public String getTipoDocumento() {
        return "MATRICULA";
    }

    @Override
    public int getLimiteDeEmprestimos() {
        return LIMITE_DE_EMPRESTIMOS;
    }

    @Override
    public String exibirDados() {
        return "Professor | Departamento: " + departamento
                + " | " + super.exibirDados();
    }

    public String getDepartamento() {
        return departamento;
    }
}
