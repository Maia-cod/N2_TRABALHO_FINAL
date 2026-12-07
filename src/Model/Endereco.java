package Model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

/**
 * Objeto de Valor (Value Object) usado dentro de Pessoa.
 *
 * A anotacao @Embeddable faz com que seus campos virem colunas da propria
 * tabela "pessoa", sem gerar uma tabela separada.
 */
@Embeddable
public class Endereco implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "logradouro", length = 150)
    private String logradouro;

    @Column(name = "numero", length = 20)
    private String numero;

    @Column(name = "cidade", length = 100)
    private String cidade;

    @Column(name = "cep", length = 20)
    private String cep;

    /** Construtor exigido pelo JPA/Hibernate. */
    public Endereco() {
    }

    public Endereco(String logradouro, String numero, String cidade, String cep) {
        this.logradouro = logradouro == null || logradouro.isBlank() ? "Nao informado" : logradouro.trim();
        this.numero = numero == null || numero.isBlank() ? "-" : numero.trim();
        this.cidade = cidade == null || cidade.isBlank() ? "Nao informado" : cidade.trim();
        this.cep = cep == null || cep.isBlank() ? "-" : cep.trim();
    }

    public String getLogradouro() {
        return logradouro;
    }

    public String getNumero() {
        return numero;
    }

    public String getCidade() {
        return cidade;
    }

    public String getCep() {
        return cep;
    }

    /** Value Objects devem ser comparados pelo valor, nao pela identidade. */
    @Override
    public boolean equals(Object objeto) {
        if (this == objeto) {
            return true;
        }
        if (!(objeto instanceof Endereco)) {
            return false;
        }
        Endereco outro = (Endereco) objeto;
        return Objects.equals(logradouro, outro.logradouro)
                && Objects.equals(numero, outro.numero)
                && Objects.equals(cidade, outro.cidade)
                && Objects.equals(cep, outro.cep);
    }

    @Override
    public int hashCode() {
        return Objects.hash(logradouro, numero, cidade, cep);
    }

    @Override
    public String toString() {
        return logradouro + ", " + numero + " - " + cidade + " - CEP " + cep;
    }
}
