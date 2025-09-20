#!/usr/bin/env python3
"""
Simplified script to run the Capim analysis
Run this from the case_capim directory
"""

import sys
import os
from pathlib import Path

# Add the project root to Python path
project_root = Path(__file__).parent
sys.path.append(str(project_root))

def main():
    """Main analysis function"""
    print("=" * 60)
    print("ANÁLISE DE DADOS CAPIM - PROCESSAMENTO")
    print("=" * 60)
    
    try:
        # Import required modules
        print("Carregando módulos...")
        from src.data_processing.data_loader import DataLoader
        from src.data_processing.data_integrator_updated import DataIntegratorUpdated as DataIntegrator
        from src.utils.database import db_manager
        import pandas as pd
        import json
        
        print("✅ Módulos carregados com sucesso")
        
        # Check data files
        print("\nVerificando arquivos de dados...")
        data_dir = Path("data")
        clinics_file = data_dir / "clinics.csv"
        subscriptions_file = data_dir / "subscriptions.csv"
        activities_file = data_dir / "activities.csv"
        
        if not all([clinics_file.exists(), subscriptions_file.exists(), activities_file.exists()]):
            print("❌ Arquivos de dados não encontrados!")
            print("Certifique-se de que os seguintes arquivos existem:")
            print(f"- {clinics_file}")
            print(f"- {subscriptions_file}")
            print(f"- {activities_file}")
            print("\nPara corrigir:")
            print("1. Mova seus arquivos CSV para o diretório data/")
            print("2. Renomeie 'activity.csv' para 'activities.csv'")
            return False
        
        print("✅ Arquivos de dados encontrados")
        
        # Initialize data loader
        print("\nInicializando carregador de dados...")
        data_loader = DataLoader()
        
        # Load data
        print("Carregando dados das clínicas...")
        clinics_df = data_loader.load_clinics_data(str(clinics_file))
        print(f"✅ {len(clinics_df)} registros de clínicas carregados")
        
        print("Carregando dados de assinaturas...")
        subscriptions_df = data_loader.load_subscriptions_data(str(subscriptions_file))
        print(f"✅ {len(subscriptions_df)} registros de assinaturas carregados")
        
        print("Carregando dados de atividades...")
        activities_df = data_loader.load_activities_data(str(activities_file))
        print(f"✅ {len(activities_df)} registros de atividades carregados")
        
        # Validate data quality
        print("\nValidando qualidade dos dados...")
        issues = data_loader.validate_data_quality()
        
        for source, source_issues in issues.items():
            if source_issues:
                print(f"⚠️  Problemas de qualidade em {source}: {source_issues}")
            else:
                print(f"✅ Nenhum problema de qualidade encontrado em {source}")
        
        # Create unified model
        print("\nCriando modelo de dados unificado...")
        integrator = DataIntegrator(data_loader)
        unified_df = integrator.create_unified_model()
        print(f"✅ Modelo unificado criado com {len(unified_df)} registros")
        
        # Save unified model to CSV
        output_file = "data/unified_clinic_model.csv"
        unified_df.to_csv(output_file, index=False)
        print(f"✅ Modelo unificado salvo em {output_file}")
        
        # Save to database
        print("Salvando no banco de dados SQLite...")
        try:
            db_manager.create_table_from_dataframe(unified_df, 'unified_clinic_model', if_exists='replace')
            print("✅ Modelo unificado salvo no banco de dados com sucesso")
        except Exception as e:
            print(f"⚠️  Falha ao salvar no banco de dados: {e}")
            print("Continuando sem banco de dados...")
        
        # Generate analysis summary
        print("\nGerando resumo da análise...")
        summary = integrator.get_analysis_summary()
        
        # Save summary to JSON
        with open('data/analysis_summary.json', 'w', encoding='utf-8') as f:
            json.dump(summary, f, indent=2, default=str, ensure_ascii=False)
        print("✅ Resumo da análise salvo em data/analysis_summary.json")
        
        # Print summary
        print("\n" + "=" * 60)
        print("RESUMO DA ANÁLISE")
        print("=" * 60)
        print(f"Total de clínicas: {summary['total_clinics']}")
        print(f"Elegíveis para análise: {summary['eligible_for_analysis']}")
        print(f"Clínicas de rede excluídas: {summary['chain_clinics_excluded']}")
        print(f"\nEstatísticas de Teste:")
        for status, count in summary['trial_stats'].items():
            print(f"  {status}: {count}")
        print(f"\nEstatísticas de Assinatura:")
        for stat, value in summary['SUBSCRIPTION_STATS'].items():
            if isinstance(value, float):
                print(f"  {stat}: {value:.2%}")
            else:
                print(f"  {stat}: {value}")
        print(f"\nEstatísticas de Atividade:")
        for stat, value in summary['activity_stats'].items():
            if isinstance(value, float):
                print(f"  {stat}: {value:.2f}")
            else:
                print(f"  {stat}: {value}")
        print("=" * 60)
        
        print("\n🎉 Processamento de dados concluído com sucesso!")
        print("\nPróximos passos:")
        print("1. Iniciar API: python api/main.py")
        print("2. Iniciar dashboard: cd dashboard && npm start")
        print("3. Acessar dashboard em: http://localhost:3000")
        
        return True
        
    except ImportError as e:
        print(f"❌ Erro de importação: {e}")
        print("\nPara corrigir:")
        print("1. Ative o ambiente virtual: venv\\Scripts\\activate")
        print("2. Instale as dependências: pip install -r requirements.txt")
        return False
        
    except Exception as e:
        print(f"❌ Erro durante o processamento: {e}")
        print(f"Tipo do erro: {type(e).__name__}")
        import traceback
        print("\nDetalhes do erro:")
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
