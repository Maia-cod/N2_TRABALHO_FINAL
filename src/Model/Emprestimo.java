package Model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import org.hibernate.annotations.ColumnDefault;

/**
 * Entidade transacional. Guarda quem pegou o livro, qual livro foi e as datas.
 *
 * O status e um Enum persistido como texto (@Enumerated(EnumType.STRING)).
 * Data de devolucao vazia = emprestimo em aberto.
 */
@Entity
@Table(name = "emprestimo")
public class Emprestimo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /** Lado "Muitos" do 1:N bidirecional com Pessoa. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "pessoa_id", nullable = false)
    private Pessoa pessoa;

    /** Lado "Muitos" do 1:N bidirecional com Livro. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "livro_id", nullable = false)
    private Livro livro;

    @Column(name = "data_emprestimo", nullable = false)
    private LocalDate dataEmprestimo;

    @Column(name = "data_prevista", nullable = false)
    private LocalDate dataPrevistaDevolucao;

    @Column(name = "data_devolucao")
    private LocalDate dataDevolucao;

    @Enumerated(EnumType.STRING)
    @ColumnDefault("'ATIVO'")
    @Column(name = "status", nullable = false, length = 20)
    private StatusEmprestimo status;

    /** Construtor exigido pelo JPA/Hibernate. */
    protected Emprestimo() {
    }

    public Emprestimo(Pessoa pessoa, Livro livro, int diasEmprestimo) {
        if (diasEmprestimo < 1) {
            throw new IllegalArgumentException("O prazo do emprestimo deve ser de pelo menos 1 dia.");
        }
        this.pessoa = pessoa;
        this.livro = livro;
        this.dataEmprestimo = LocalDate.now();
        this.dataPrevistaDevolucao = dataEmprestimo.plusDays(diasEmprestimo);
        this.status = StatusEmprestimo.ATIVO;
    }

    public void registrarDevolucao(LocalDate data) {
        this.dataDevolucao = data;
        this.status = StatusEmprestimo.DEVOLVIDO;
        livro.devolver();
    }

    public boolean isAtivo() {
        return status == StatusEmprestimo.ATIVO && dataDevolucao == null;
    }

    public Long getId() {
        return id;
    }

    public Pessoa getPessoa() {
        return pessoa;
    }

    public Livro getLivro() {
        return livro;
    }

    public LocalDate getDataEmprestimo() {
        return dataEmprestimo;
    }

    public LocalDate getDataPrevistaDevolucao() {
        return dataPrevistaDevolucao;
    }

    public LocalDate getDataDevolucao() {
        return dataDevolucao;
    }

    public StatusEmprestimo getStatus() {
        return status;
    }

    /** Usado apenas pelos metodos que sincronizam o lado 1 do 1:N. */
    void setPessoa(Pessoa pessoa) {
        this.pessoa = pessoa;
    }

    void setLivro(Livro livro) {
        this.livro = livro;
    }

    @Override
    public String toString() {
        String situacao = isAtivo()
                ? "em aberto (previsao " + dataPrevistaDevolucao + ")"
                : "devolvido em " + dataDevolucao;
        return String.format("#%s | %s pegou \"%s\" | %s | status: %s",
                id == null ? "-" : id, pessoa.getNome(), livro.getTitulo(), situacao, status);
    }
}
