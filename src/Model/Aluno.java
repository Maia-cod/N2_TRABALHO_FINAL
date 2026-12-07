package Model;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Subclasse de Pessoa. Aqui entram curso, ano de entrada e o limite de 3
 * livros. O valor "ALUNO" vai para a coluna tipo (SINGLE_TABLE).
 */
@Entity
@DiscriminatorValue("ALUNO")
public class Aluno extends Pessoa {

    public static final int LIMITE_DE_EMPRESTIMOS = 3;

    @Column(name = "curso", length = 100)
    private String curso;

    @Column(name = "ano_entrada")
    private int anoDeEntrada;

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Aluno() {
    }

    public Aluno(String nome, String ra, String curso, int anoDeEntrada, Endereco endereco) {
        super(nome, ra, endereco);
        this.curso = curso;
        this.anoDeEntrada = anoDeEntrada;
    }

    @Override
    public String getTipoDocumento() {
        return "RA";
    }

    @Override
    public int getLimiteDeEmprestimos() {
        return LIMITE_DE_EMPRESTIMOS;
    }

    @Override
    public String exibirDados() {
        return "Aluno | Curso: " + curso + " | Ano de entrada: " + anoDeEntrada
                + " | " + super.exibirDados();
    }

    public String getCurso() {
        return curso;
    }

    public int getAnoDeEntrada() {
        return anoDeEntrada;
    }
}
